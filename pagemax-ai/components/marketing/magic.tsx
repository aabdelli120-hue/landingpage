import { Check } from "lucide-react";
import { t } from "@/lib/i18n";
import { BrowserFrame } from "@/components/marketing/browser-frame";
import { MiniLandingPage, getTheme } from "@/components/marketing/mini-landings";
import { Reveal } from "@/components/marketing/reveal";

export function MagicTransformation() {
  const steps = [
    t("ar", "marketing.magic.step.analyze"),
    t("ar", "marketing.magic.step.design"),
    t("ar", "marketing.magic.step.copy"),
    t("ar", "marketing.magic.step.build"),
  ];

  return (
    <section className="border-y border-[#E2E8F0] bg-white py-20">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            {t("ar", "marketing.magic.title")}
          </h2>
        </Reveal>

        <div className="mt-12 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <Reveal>
            <div className="h-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <p className="text-xs font-semibold tracking-wide text-[#2563EB]">INPUT</p>
              <p className="mt-1 text-lg font-bold">{t("ar", "marketing.magic.input")}</p>
              <div className="mt-4 space-y-3 text-sm">
                <Field label={t("ar", "marketing.magic.product")} value="جاكيت المدينة" />
                <Field label={t("ar", "marketing.magic.price")} value="8.700 دج" />
                <Field label={t("ar", "marketing.magic.category")} value="أزياء" />
                <Field label={t("ar", "marketing.magic.benefits")} value="قصة مضبوطة، خامة مريحة، شحن لكل الولايات" />
                <div>
                  <p className="mb-2 text-xs text-slate-500">{t("ar", "marketing.magic.images")}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {["#111111", "#E5E7EB", "#DC2626"].map((color) => (
                      <div key={color} className="h-12 rounded-md" style={{ background: color }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <Connector />

          <Reveal delayMs={80}>
            <div className="h-full rounded-xl border border-[#E2E8F0] bg-white p-5">
              <p className="text-xs font-semibold tracking-wide text-[#7C3AED]">AI PROCESSING</p>
              <p className="mt-1 text-lg font-bold">{t("ar", "marketing.magic.process")}</p>
              <ul className="mt-5 space-y-3">
                {steps.map((step) => (
                  <li key={step} className="flex items-center justify-between rounded-lg bg-[#F8FAFC] px-3 py-2.5 text-sm">
                    <span>{step}</span>
                    <span className="inline-flex items-center gap-1 text-[#16A34A]">
                      <Check className="size-4" />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Connector />

          <Reveal delayMs={160}>
            <div className="h-full">
              <p className="mb-3 text-xs font-semibold tracking-wide text-[#06B6D4]">OUTPUT</p>
              <p className="mb-3 text-lg font-bold">{t("ar", "marketing.magic.output")}</p>
              <BrowserFrame heightClassName="h-[22rem]">
                <MiniLandingPage theme={getTheme("fashion")} />
              </BrowserFrame>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2">
      <p className="text-[11px] text-slate-500">{label}</p>
      <p className="mt-0.5 font-medium text-[#0F172A]">{value}</p>
    </div>
  );
}

function Connector() {
  return (
    <div className="hidden items-center justify-center lg:flex" aria-hidden>
      <div className="h-px w-8 bg-[#CBD5E1]" />
    </div>
  );
}
