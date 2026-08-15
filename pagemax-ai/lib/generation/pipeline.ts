import { getAIProvider } from "@/lib/ai";
import { generateFormSchema, type GenerateFormInput, type LandingPageJson } from "@/lib/ai/schema";
import { sanitizeAiOutput } from "@/lib/ai/sanitize-output";
import { commitCredits, getCost, refundCredits, reserveCredits } from "@/lib/credits/service";
import { getEmailProvider } from "@/lib/email";
import { getRenderer } from "@/lib/rendering";
import { createAdminClient } from "@/lib/supabase/admin";
import { env } from "@/lib/env";

export type PipelineResult = {
  generationId: string;
  landingPageId: string;
  versionId: string;
};

function sectionPreview(json: LandingPageJson) {
  return json.sections.map((section) => {
    const record = section as unknown as Record<string, unknown>;
    return {
      type: section.type,
      title: String(record.title ?? record.headline ?? section.type),
      body: String(record.body ?? record.subheadline ?? record.details ?? ""),
    };
  });
}

async function failGeneration(
  db: ReturnType<typeof createAdminClient>,
  generationId: string,
  workspaceId: string,
  message: string,
  reserved: boolean,
) {
  if (reserved) {
    try {
      await refundCredits(workspaceId, generationId, db);
      await db
        .from("generations")
        .update({ status: "refunded", error_message: message, completed_at: new Date().toISOString() })
        .eq("id", generationId);
      return;
    } catch {
      // refund once; if already refunded the RPC is a no-op
    }
  }
  await db
    .from("generations")
    .update({ status: "failed", error_message: message, completed_at: new Date().toISOString() })
    .eq("id", generationId);
}

export async function runGenerationPipeline(options: {
  userId: string;
  workspaceId: string;
  input: unknown;
}): Promise<PipelineResult> {
  const input: GenerateFormInput = generateFormSchema.parse(options.input);
  const db = createAdminClient();
  const cost = await getCost(db);
  const started = Date.now();

  const { data: generation, error: genError } = await db
    .from("generations")
    .insert({
      workspace_id: options.workspaceId,
      user_id: options.userId,
      product_id: input.productId ?? null,
      tool_slug: "landing_page",
      status: "queued",
      stars_reserved: cost,
      input_payload: input,
      template_slug: input.templateSlug,
    })
    .select("id")
    .single();

  if (genError || !generation) {
    throw new Error(genError?.message ?? "FAILED_CREATE_GENERATION");
  }

  const generationId = generation.id as string;
  let reserved = false;

  try {
    await reserveCredits(options.workspaceId, generationId, cost, db);
    reserved = true;

    await db
      .from("generations")
      .update({ status: "processing", started_at: new Date().toISOString() })
      .eq("id", generationId);

    const raw = await getAIProvider().generateLandingJson(input);
    const json = sanitizeAiOutput(raw, input);

    await db.from("generations").update({ status: "rendering", output_json: json }).eq("id", generationId);

    const jpeg = await getRenderer().renderJpeg({
      productName: input.productName,
      price: input.price,
      currency: input.currency,
      cta: input.cta || "اطلب الآن",
      storeName: input.storeName,
      locale: input.locale,
      sections: sectionPreview(json),
    });

    const jpegPath = `${options.workspaceId}/pages/${generationId}.jpg`;
    const { error: uploadError } = await db.storage.from("landing-pages").upload(jpegPath, jpeg, {
      contentType: "image/jpeg",
      upsert: true,
    });
    if (uploadError) throw uploadError;

    const { count } = await db
      .from("landing_pages")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", options.workspaceId);

    const pageNumber = (count ?? 0) + 1;
    const title = `${input.productName} — Landing Page #${pageNumber}`;

    const { data: page, error: pageError } = await db
      .from("landing_pages")
      .insert({
        workspace_id: options.workspaceId,
        product_id: input.productId ?? null,
        title,
        template_slug: json.theme.template,
      })
      .select("id")
      .single();
    if (pageError || !page) throw pageError ?? new Error("FAILED_PAGE");

    const { data: version, error: versionError } = await db
      .from("landing_page_versions")
      .insert({
        landing_page_id: page.id,
        version_number: 1,
        generation_id: generationId,
        json_content: json,
        jpeg_path: jpegPath,
        width: 1080,
        height: 5000,
      })
      .select("id")
      .single();
    if (versionError || !version) throw versionError ?? new Error("FAILED_VERSION");

    await db
      .from("landing_pages")
      .update({ current_version_id: version.id })
      .eq("id", page.id);

    await db
      .from("generations")
      .update({
        status: "completed",
        landing_page_id: page.id,
        version_id: version.id,
        stars_consumed: cost,
        completed_at: new Date().toISOString(),
        duration_ms: Date.now() - started,
      })
      .eq("id", generationId);

    await commitCredits(options.workspaceId, generationId, db);

    if (input.emailOnComplete && input.emailTo) {
      const { data: signed } = await db.storage.from("landing-pages").createSignedUrl(jpegPath, 60 * 60 * 24 * 3);
      if (signed?.signedUrl) {
        await getEmailProvider().sendGenerationEmail({
          to: input.emailTo,
          productName: input.productName,
          pageTitle: input.productName,
          downloadUrl: signed.signedUrl,
        });
      }
    }

    return {
      generationId,
      landingPageId: page.id as string,
      versionId: version.id as string,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "GENERATION_FAILED";
    await failGeneration(db, generationId, options.workspaceId, message, reserved);
    throw error;
  }
}

export async function runRegeneratePipeline(options: {
  userId: string;
  workspaceId: string;
  landingPageId: string;
  input: unknown;
}) {
  const input: GenerateFormInput = generateFormSchema.parse(options.input);
  const db = createAdminClient();
  const cost = await getCost(db);
  const started = Date.now();

  const { data: generation, error: genError } = await db
    .from("generations")
    .insert({
      workspace_id: options.workspaceId,
      user_id: options.userId,
      landing_page_id: options.landingPageId,
      product_id: input.productId ?? null,
      tool_slug: "landing_page",
      status: "queued",
      stars_reserved: cost,
      input_payload: input,
      template_slug: input.templateSlug,
    })
    .select("id")
    .single();
  if (genError || !generation) throw genError ?? new Error("FAILED_CREATE_GENERATION");

  const generationId = generation.id as string;
  let reserved = false;

  try {
    await reserveCredits(options.workspaceId, generationId, cost, db);
    reserved = true;
    await db.from("generations").update({ status: "processing", started_at: new Date().toISOString() }).eq("id", generationId);

    const raw = await getAIProvider().generateLandingJson(input);
    const json = sanitizeAiOutput(raw, input);
    const jpeg = await getRenderer().renderJpeg({
      productName: input.productName,
      price: input.price,
      currency: input.currency,
      cta: input.cta || "اطلب الآن",
      storeName: input.storeName,
      locale: input.locale,
      sections: sectionPreview(json),
    });
    const jpegPath = `${options.workspaceId}/pages/${generationId}.jpg`;
    const { error: uploadError } = await db.storage.from("landing-pages").upload(jpegPath, jpeg, {
      contentType: "image/jpeg",
      upsert: true,
    });
    if (uploadError) throw uploadError;

    const { data: last } = await db
      .from("landing_page_versions")
      .select("version_number")
      .eq("landing_page_id", options.landingPageId)
      .order("version_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: version, error: versionError } = await db
      .from("landing_page_versions")
      .insert({
        landing_page_id: options.landingPageId,
        version_number: (last?.version_number ?? 0) + 1,
        generation_id: generationId,
        json_content: json,
        jpeg_path: jpegPath,
        width: 1080,
        height: 5000,
      })
      .select("id")
      .single();
    if (versionError || !version) throw versionError ?? new Error("FAILED_VERSION");

    await db.from("landing_pages").update({ current_version_id: version.id, title: input.productName }).eq("id", options.landingPageId);
    await db
      .from("generations")
      .update({
        status: "completed",
        version_id: version.id,
        stars_consumed: cost,
        completed_at: new Date().toISOString(),
        duration_ms: Date.now() - started,
        output_json: json,
      })
      .eq("id", generationId);
    await commitCredits(options.workspaceId, generationId, db);
    return { generationId, landingPageId: options.landingPageId, versionId: version.id as string };
  } catch (error) {
    const message = error instanceof Error ? error.message : "GENERATION_FAILED";
    await failGeneration(db, generationId, options.workspaceId, message, reserved);
    throw error;
  }
}

export function publicAppUrl() {
  return env.appUrl.replace(/\/$/, "");
}
