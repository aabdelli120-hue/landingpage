import { NextResponse } from "next/server";
import { isAuthContext, requireApiUser } from "@/lib/auth/require-user";
import { createAdminClient } from "@/lib/supabase/admin";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const ctx = await requireApiUser();
  if (!isAuthContext(ctx)) return ctx;
  if (!ctx.workspace) return NextResponse.json({ error: "NO_WORKSPACE" }, { status: 400 });
  const db = createAdminClient();
  const { error } = await db
    .from("landing_pages")
    .delete()
    .eq("id", id)
    .eq("workspace_id", ctx.workspace.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
