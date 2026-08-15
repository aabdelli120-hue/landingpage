import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { AiSettingsForm } from "@/components/admin/ai-settings-form";

export default async function AdminAiSettings() {
  await requireAdmin();
  const db = createAdminClient();
  const { data } = await db.from("ai_settings").select("*").eq("id", 1).maybeSingle();
  if (!data) return <p>لا توجد إعدادات.</p>;
  return (
    <AiSettingsForm
      initial={{
        system_prompt: data.system_prompt,
        landing_page_prompt: data.landing_page_prompt,
        copywriting_rules: data.copywriting_rules,
        design_rules: data.design_rules,
        forbidden_claims: data.forbidden_claims,
        model: data.model,
      }}
    />
  );
}
