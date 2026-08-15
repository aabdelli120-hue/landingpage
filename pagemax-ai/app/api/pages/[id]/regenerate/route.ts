import { NextResponse } from "next/server";
import { isAuthContext, requireApiUser } from "@/lib/auth/require-user";
import { runRegeneratePipeline } from "@/lib/generation/pipeline";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const ctx = await requireApiUser();
  if (!isAuthContext(ctx)) return ctx;
  if (!ctx.workspace) return NextResponse.json({ error: "NO_WORKSPACE" }, { status: 400 });

  const db = createAdminClient();
  const { data: page } = await db
    .from("landing_pages")
    .select("id")
    .eq("id", id)
    .eq("workspace_id", ctx.workspace.id)
    .maybeSingle();
  if (!page) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  const { data: generation } = await db
    .from("generations")
    .select("input_payload")
    .eq("landing_page_id", id)
    .eq("status", "completed")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!generation?.input_payload) {
    return NextResponse.json({ error: "NO_INPUT" }, { status: 400 });
  }

  try {
    const result = await runRegeneratePipeline({
      userId: ctx.userId,
      workspaceId: ctx.workspace.id,
      landingPageId: id,
      input: generation.input_payload,
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "REGENERATE_FAILED";
    return NextResponse.json({ error: message }, { status: message.includes("INSUFFICIENT") ? 402 : 400 });
  }
}
