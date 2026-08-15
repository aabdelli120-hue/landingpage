import { NextResponse } from "next/server";
import { isAuthContext, requireApiUser } from "@/lib/auth/require-user";
import { getEmailProvider } from "@/lib/email";
import { checkRateLimit, getClientIp, rateLimitKey } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const ctx = await requireApiUser();
  if (!isAuthContext(ctx)) return ctx;
  if (!ctx.workspace) return NextResponse.json({ error: "NO_WORKSPACE" }, { status: 400 });

  const limited = checkRateLimit(rateLimitKey(getClientIp(request.headers), "email"), 10, 60 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }
  const supabase = await createClient();
  const { data: page } = await supabase
    .from("landing_pages")
    .select("id, title, current_version_id")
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

  const { data } = await supabase.storage.from("landing-pages").createSignedUrl(version.jpeg_path, 60 * 60 * 24);
  if (!data?.signedUrl) return NextResponse.json({ error: "SIGN_FAILED" }, { status: 500 });

  if (!ctx.email) return NextResponse.json({ error: "NO_EMAIL" }, { status: 400 });

  await getEmailProvider().sendGenerationEmail({
    to: ctx.email,
    productName: page.title,
    pageTitle: page.title,
    downloadUrl: data.signedUrl,
  });

  return NextResponse.json({ ok: true });
}
