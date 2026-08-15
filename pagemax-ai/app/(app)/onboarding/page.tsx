"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n";

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    storeName: "",
    businessType: "",
    storeUrl: "",
    locale: "ar",
    wilaya: "",
    productTypes: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.storeName.trim()) {
      toast.error(t("ar", "onboarding.required"));
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("complete_onboarding", {
        p_store_name: form.storeName,
        p_business_type: form.businessType || null,
        p_store_url: form.storeUrl || null,
        p_locale: form.locale,
        p_wilaya: form.wilaya || null,
        p_product_types: form.productTypes || null,
      });
      if (error) throw error;
      router.replace("/dashboard");
      router.refresh();
    } catch {
      toast.error(t("ar", "common.error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8">
        <h1 className="text-2xl font-bold">{t("ar", "onboarding.title")}</h1>
        <p className="mt-1 text-sm text-slate-500">{t("ar", "onboarding.sub")}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label={t("ar", "onboarding.storeName")}>
            <Input value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} required />
          </Field>
          <Field label={t("ar", "onboarding.businessType")}>
            <Input value={form.businessType} onChange={(e) => setForm({ ...form, businessType: e.target.value })} />
          </Field>
          <Field label={t("ar", "onboarding.storeUrl")}>
            <Input value={form.storeUrl} onChange={(e) => setForm({ ...form, storeUrl: e.target.value })} />
          </Field>
          <Field label={t("ar", "onboarding.locale")}>
            <select
              className="h-10 w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
              value={form.locale}
              onChange={(e) => setForm({ ...form, locale: e.target.value })}
            >
              <option value="ar">العربية</option>
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </Field>
          <Field label={t("ar", "onboarding.wilaya")}>
            <Input value={form.wilaya} onChange={(e) => setForm({ ...form, wilaya: e.target.value })} />
          </Field>
          <Field label={t("ar", "onboarding.productTypes")}>
            <Textarea value={form.productTypes} onChange={(e) => setForm({ ...form, productTypes: e.target.value })} />
          </Field>
          <Button type="submit" className="w-full" disabled={loading}>
            {t("ar", "onboarding.submit")}
          </Button>
        </form>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
