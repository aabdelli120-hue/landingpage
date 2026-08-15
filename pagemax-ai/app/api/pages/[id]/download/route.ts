import { NextResponse } from "next/server";
import { isAuthContext, requireApiUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const ctx = await requireApiUser();
  if (!isAuthContext(ctx)) return ctx;
  if (!ctx.workspace) return NextResponse.json({ error: "NO_WORKSPACE" }, { status: 400 });
  const supabase = await createClient();
  const { data: page } = await supabase
    .from("landing_pages")
    .select("id, current_version_id")
    .eq("id", id)
    .eq("workspace_id", ctx.workspace.id)
    .maybeSingle();
  if (!page) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  const { data: version } = await supabase
    .from("landing_page_versions")
    .select("jpeg_path")
    .eq("id", page.current_version_id)
    .maybeSingle();
  if (!version?.jpeg_path) return NextResponse.json({ error: "NO_FILE" }, { status: 404 });

  const { data } = await supabase.storage.from("landing-pages").createSignedUrl(version.jpeg_path, 120);
  if (!data?.signedUrl) return NextResponse.json({ error: "SIGN_FAILED" }, { status: 500 });
  return NextResponse.json({ url: data.signedUrl });
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return POST(request, context);
}
