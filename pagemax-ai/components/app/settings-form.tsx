"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n";
import type { Workspace } from "@/lib/auth/require-user";

export function SettingsForm({ workspace }: { workspace: Workspace }) {
  const [form, setForm] = useState({
    name: workspace.name,
    store_url: workspace.store_url ?? "",
    wilaya: workspace.wilaya ?? "",
    phone: workspace.phone ?? "",
    whatsapp: workspace.whatsapp ?? "",
    facebook_url: workspace.facebook_url ?? "",
    instagram_url: workspace.instagram_url ?? "",
    delivery_info: workspace.delivery_info ?? "",
    payment_methods: workspace.payment_methods ?? "",
    return_policy: workspace.return_policy ?? "",
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from("workspaces").update(form).eq("id", workspace.id);
    if (error) toast.error(t("ar", "common.error"));
    else toast.success(t("ar", "settings.saved"));
  }

  return (
    <form onSubmit={save} className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">{t("ar", "settings.title")}</h1>
      <p className="text-sm text-slate-500">{t("ar", "settings.store")}</p>
      {(
        [
          ["name", "اسم المتجر"],
          ["store_url", "رابط المتجر"],
          ["wilaya", "الولاية"],
          ["phone", "الهاتف"],
          ["whatsapp", "واتساب"],
          ["facebook_url", "فيسبوك"],
          ["instagram_url", "إنستغرام"],
        ] as const
      ).map(([key, label]) => (
        <div key={key} className="space-y-2">
          <Label>{label}</Label>
          <Input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        </div>
      ))}
      <div className="space-y-2">
        <Label>التوصيل</Label>
        <Textarea value={form.delivery_info} onChange={(e) => setForm({ ...form, delivery_info: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label>طرق الدفع</Label>
        <Input value={form.payment_methods} onChange={(e) => setForm({ ...form, payment_methods: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label>سياسة الإرجاع</Label>
        <Textarea value={form.return_policy} onChange={(e) => setForm({ ...form, return_policy: e.target.value })} />
      </div>
      <Button type="submit">{t("ar", "settings.save")}</Button>
    </form>
  );
}
