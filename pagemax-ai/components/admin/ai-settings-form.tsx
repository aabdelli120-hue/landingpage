"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n";

export function AiSettingsForm({
  initial,
}: {
  initial: {
    system_prompt: string;
    landing_page_prompt: string;
    copywriting_rules: string | null;
    design_rules: string | null;
    forbidden_claims: string | null;
    model: string;
  };
}) {
  const [form, setForm] = useState(initial);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from("ai_settings").update(form).eq("id", 1);
    if (error) toast.error(error.message);
    else toast.success(t("ar", "settings.saved"));
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <h1 className="text-2xl font-bold">{t("ar", "admin.ai")}</h1>
      <div className="space-y-2">
        <Label>{t("ar", "admin.prompt")}</Label>
        <Textarea
          className="min-h-64"
          value={form.system_prompt}
          onChange={(e) => setForm({ ...form, system_prompt: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label>تعليمات صفحة الهبوط</Label>
        <Textarea
          className="min-h-32"
          value={form.landing_page_prompt}
          onChange={(e) => setForm({ ...form, landing_page_prompt: e.target.value })}
        />
      </div>
      <Button type="submit">{t("ar", "admin.savePrompt")}</Button>
    </form>
  );
}
