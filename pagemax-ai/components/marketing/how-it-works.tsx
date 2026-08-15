import { t } from "@/lib/i18n";
import { Reveal } from "@/components/marketing/reveal";
import type { ReactNode } from "react";

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-24 border-y border-[#E2E8F0] bg-[#F8FAFC] py-20">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            {t("ar", "marketing.how.title")}
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <Reveal>
            <Step n="01" title={t("ar", "marketing.how.1.title")} body={t("ar", "marketing.how.1.body")}>
              <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs">
                <div className="h-7 rounded bg-[#F1F5F9]" />
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div className="h-7 rounded bg-[#F1F5F9]" />
                  <div className="h-7 rounded bg-[#EFF6FF]" />
                </div>
                <div className="mt-2 h-16 rounded bg-[#F8FAFC]" />
              </div>
            </Step>
          </Reveal>
          <Reveal delayMs={80}>
            <Step n="02" title={t("ar", "marketing.how.2.title")} body={t("ar", "marketing.how.2.body")}>
              <div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs">
                {["تحليل المنتج", "اختيار الهيكل", "كتابة المحتوى"].map((label) => (
                  <div key={label} className="flex items-center justify-between rounded bg-[#F8FAFC] px-2 py-2">
                    <span>{label}</span>
                    <span className="text-[#16A34A]">✓</span>
                  </div>
                ))}
              </div>
            </Step>
          </Reveal>
          <Reveal delayMs={160}>
            <Step n="03" title={t("ar", "marketing.how.3.title")} body={t("ar", "marketing.how.3.body")}>
              <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-white p-3">
                <div className="h-24 w-16 rounded bg-[#0F172A]" />
                <div className="text-xs">
                  <p className="font-bold">JPEG</p>
                  <p className="mt-1 text-slate-500">1080 × 5000</p>
                  <p className="mt-2 font-semibold text-[#2563EB]">جاهز للإعلان</p>
                </div>
              </div>
            </Step>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Step({
  n,
  title,
  body,
  children,
}: {
  n: string;
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <article className="rounded-xl border border-[#E2E8F0] bg-white p-6">
      {children}
      <p className="mt-5 text-xs font-semibold tracking-wide text-[#2563EB]">{n}</p>
      <h3 className="mt-1 text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
    </article>
  );
}
