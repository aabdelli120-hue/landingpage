"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n";
import { GenerationScreen } from "@/components/generate/generation-screen";

type Template = { slug: string; name_ar: string };

const steps = ["generate.step1", "generate.step2", "generate.step3", "generate.step4", "generate.step5"] as const;

export function GenerateForm({
  workspaceId,
  cost,
  balance,
  templates,
}: {
  workspaceId: string;
  cost: number;
  balance: number;
  templates: Template[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState<"idle" | "uploading" | "generating">("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [form, setForm] = useState({
    productName: "",
    category: "",
    description: "",
    mainBenefits: "",
    price: "",
    currency: "DA",
    oldPrice: "",
    discount: "",
    offer: "",
    cta: "اطلب الآن",
    targetAudience: "",
    problemsSolved: "",
    features: "",
    customerObjections: "",
    toneOfVoice: "",
    phone: "",
    whatsapp: "",
    facebookUrl: "",
    instagramUrl: "",
    storeUrl: "",
    deliveryInfo: "",
    paymentMethod: "",
    warranty: "",
    templateSlug: "auto",
    locale: "ar",
  });

  const insufficient = balance < cost;

  const onDrop = useCallback((accepted: File[]) => {
    setFiles((prev) => [...prev, ...accepted].slice(0, 8));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"] },
    maxSize: 10 * 1024 * 1024,
  });

  const progress = useMemo(() => (step / 5) * 100, [step]);

  async function submit() {
    if (insufficient) {
      router.push("/billing");
      return;
    }
    if (!form.productName || !form.price || files.length === 0) {
      toast.error("أدخل اسم المنتج والسعر وصورة واحدة على الأقل.");
      setStep(1);
      return;
    }
    setLoading(true);
    setPhase("uploading");
    setUploadProgress(0);
    try {
      const supabase = createClient();
      const imageUrls: string[] = [];
      for (const [index, file] of files.entries()) {
        const ext = file.name.split(".").pop() ?? "jpg";
        const path = `${workspaceId}/uploads/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("product-images").upload(path, file, {
          contentType: file.type,
          upsert: false,
        });
        if (error) throw error;
        const { data } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24);
        if (data?.signedUrl) imageUrls.push(data.signedUrl);
        setUploadProgress(Math.round(((index + 1) / files.length) * 100));
      }

      setPhase("generating");
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, imageUrls }),
      });
      const payload = (await response.json()) as { landingPageId?: string; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "failed");
      toast.success(t("ar", "generate.success"));
      router.push(`/pages/${payload.landingPageId}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("ar", "common.error"));
      setPhase("idle");
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {phase !== "idle" ? <GenerationScreen phase={phase} uploadProgress={uploadProgress} /> : null}
      <div>
        <h1 className="text-2xl font-bold">{t("ar", "generate.title")}</h1>
        <p className="mt-1 text-sm text-slate-500">{t("ar", "generate.progress", { step })}</p>
      </div>
      <Progress value={progress} />
      <div className="flex gap-2 text-xs">
        {steps.map((key, i) => (
          <span key={key} className={i + 1 === step ? "font-semibold text-[#2563EB]" : "text-slate-400"}>
            {t("ar", key)}
          </span>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
        {step === 1 ? (
          <>
            <Field label={t("ar", "generate.productName")}>
              <Input value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.category")}>
              <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.description")}>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.benefits")}>
              <Textarea value={form.mainBenefits} onChange={(e) => setForm({ ...form, mainBenefits: e.target.value })} />
            </Field>
            <div>
              <Label>{t("ar", "generate.images")}</Label>
              <div
                {...getRootProps()}
                className="mt-2 cursor-pointer rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center text-sm text-slate-500"
              >
                <input {...getInputProps()} />
                {isDragActive ? "أفلت الصور هنا" : t("ar", "generate.imagesHint")}
              </div>
              <ul className="mt-3 space-y-1 text-sm">
                {files.map((file) => (
                  <li key={file.name}>{file.name}</li>
                ))}
              </ul>
            </div>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("ar", "generate.price")}>
                <Input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </Field>
              <Field label={t("ar", "generate.currency")}>
                <Input value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
              </Field>
              <Field label={t("ar", "generate.oldPrice")}>
                <Input value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} />
              </Field>
              <Field label={t("ar", "generate.discount")}>
                <Input value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
              </Field>
            </div>
            <Field label={t("ar", "generate.offer")}>
              <Textarea value={form.offer} onChange={(e) => setForm({ ...form, offer: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.ctaLabel")}>
              <Input value={form.cta} onChange={(e) => setForm({ ...form, cta: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.warranty")}>
              <Input value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} />
            </Field>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Field label={t("ar", "generate.audience")}>
              <Textarea value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.problems")}>
              <Textarea value={form.problemsSolved} onChange={(e) => setForm({ ...form, problemsSolved: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.features")}>
              <Textarea value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.objections")}>
              <Textarea value={form.customerObjections} onChange={(e) => setForm({ ...form, customerObjections: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.tone")}>
              <Input value={form.toneOfVoice} onChange={(e) => setForm({ ...form, toneOfVoice: e.target.value })} />
            </Field>
          </>
        ) : null}

        {step === 4 ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("ar", "generate.phone")}>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </Field>
              <Field label={t("ar", "generate.whatsapp")}>
                <Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
              </Field>
              <Field label={t("ar", "generate.facebook")}>
                <Input value={form.facebookUrl} onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })} />
              </Field>
              <Field label={t("ar", "generate.instagram")}>
                <Input value={form.instagramUrl} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} />
              </Field>
            </div>
            <Field label={t("ar", "generate.storeUrl")}>
              <Input value={form.storeUrl} onChange={(e) => setForm({ ...form, storeUrl: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.delivery")}>
              <Textarea value={form.deliveryInfo} onChange={(e) => setForm({ ...form, deliveryInfo: e.target.value })} />
            </Field>
            <Field label={t("ar", "generate.payment")}>
              <Input value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} />
            </Field>
          </>
        ) : null}

        {step === 5 ? (
          <>
            <Field label={t("ar", "generate.template")}>
              <select
                className="min-h-12 w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                value={form.templateSlug}
                onChange={(e) => setForm({ ...form, templateSlug: e.target.value })}
              >
                <option value="auto">{t("ar", "generate.templateAuto")}</option>
                {templates.map((tpl) => (
                  <option key={tpl.slug} value={tpl.slug}>
                    {tpl.name_ar}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("ar", "generate.locale")}>
              <select
                className="min-h-12 w-full rounded-lg border border-[#E2E8F0] px-3 text-sm"
                value={form.locale}
                onChange={(e) => setForm({ ...form, locale: e.target.value })}
              >
                <option value="ar">العربية</option>
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </Field>
            {insufficient ? (
              <p className="rounded-lg bg-[#FEF2F2] p-3 text-sm text-[#991B1B]">{t("ar", "generate.insufficient")}</p>
            ) : null}
          </>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" className="min-h-12" disabled={step === 1} onClick={() => setStep((s) => s - 1)}>
          {t("ar", "generate.back")}
        </Button>
        {step < 5 ? (
          <Button className="min-h-12" onClick={() => setStep((s) => s + 1)}>{t("ar", "generate.next")}</Button>
        ) : insufficient ? (
          <Button asChild className="min-h-12">
            <a href="/billing">{t("ar", "generate.buy")}</a>
          </Button>
        ) : (
          <Button className="min-h-12" onClick={submit} disabled={loading}>
            {loading ? t("ar", "generate.saving") : t("ar", "generate.cta", { cost })}
          </Button>
        )}
      </div>
    </div>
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
