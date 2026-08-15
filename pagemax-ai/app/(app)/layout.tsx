import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app/header";
import { AppSidebar } from "@/components/app/sidebar";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const ctx = await requireUser({ allowUnonboarded: true });
  if (!ctx.profile.onboarded_at) {
    return <div className="min-h-screen bg-[#F8FAFC]">{children}</div>;
  }
  if (!ctx.workspace) redirect("/onboarding");

  const supabase = await createClient();
  const { data: balance } = await supabase
    .from("credit_balances")
    .select("available")
    .eq("workspace_id", ctx.workspace.id)
    .maybeSingle();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] lg:flex-row">
      <AppSidebar
        storeName={ctx.workspace.name}
        stars={balance?.available ?? 0}
        isAdmin={ctx.profile.role === "admin"}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          storeName={ctx.workspace.name}
          stars={balance?.available ?? 0}
          name={ctx.profile.full_name || ctx.workspace.name}
        />
        <div className="flex-1 p-4 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
