import { redirect } from "next/navigation";
import { requireUser, type AuthContext } from "@/lib/auth/require-user";

export async function requireAdmin(): Promise<AuthContext> {
  const ctx = await requireUser({ allowUnonboarded: true });
  if (ctx.profile.role !== "admin") {
    redirect("/dashboard");
  }
  return ctx;
}
