import { NextResponse } from "next/server";
import { isAuthContext, requireApiUser } from "@/lib/auth/require-user";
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
    .select("*")
    .eq("id", id)
    .eq("workspace_id", ctx.workspace.id)
    .maybeSingle();
  if (!page) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  const { data: version } = await db
    .from("landing_page_versions")
    .select("*")
    .eq("id", page.current_version_id)
    .maybeSingle();

  const { data: copy, error } = await db
    .from("landing_pages")
    .insert({
      workspace_id: ctx.workspace.id,
      product_id: page.product_id,
      title: `${page.title} (نسخة)`,
      template_slug: page.template_slug,
    })
    .select("id")
    .single();
  if (error || !copy) return NextResponse.json({ error: error?.message ?? "COPY_FAILED" }, { status: 500 });

  if (version) {
    const { data: newVersion } = await db
      .from("landing_page_versions")
      .insert({
        landing_page_id: copy.id,
        version_number: 1,
        json_content: version.json_content,
        jpeg_path: version.jpeg_path,
        thumbnail_path: version.thumbnail_path,
        width: version.width,
        height: version.height,
      })
      .select("id")
      .single();
    if (newVersion) {
      await db.from("landing_pages").update({ current_version_id: newVersion.id }).eq("id", copy.id);
    }
  }

  return NextResponse.json({ landingPageId: copy.id });
}
