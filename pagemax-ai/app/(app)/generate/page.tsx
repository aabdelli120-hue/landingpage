import { GenerateForm } from "@/components/generate/form";
import { requireUser } from "@/lib/auth/require-user";
import { fetchTemplates } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";

export default async function GeneratePage() {
  const ctx = await requireUser();
  const supabase = await createClient();
  const [{ data: setting }, { data: tool }, { data: balance }, templates] = await Promise.all([
    supabase.from("app_settings").select("value").eq("key", "generation_cost_stars").maybeSingle(),
    supabase.from("ai_tools").select("cost_stars").eq("slug", "landing_page").maybeSingle(),
    supabase.from("credit_balances").select("available").eq("workspace_id", ctx.workspace!.id).maybeSingle(),
    fetchTemplates(),
  ]);

  const settingCost =
    typeof setting?.value === "number"
      ? setting.value
      : typeof setting?.value === "string"
        ? Number(setting.value)
        : NaN;
  const cost = Number.isFinite(settingCost) ? settingCost : (tool?.cost_stars ?? 100);

  return (
    <GenerateForm
      workspaceId={ctx.workspace!.id}
      cost={cost}
      balance={balance?.available ?? 0}
      templates={templates}
    />
  );
}
