import { t } from "@/lib/i18n";
import { Reveal } from "@/components/marketing/reveal";
import { cn } from "@/lib/utils";

const tools = [
  { key: "marketing.toolbox.landing", available: true },
  { key: "marketing.toolbox.creatives", available: false },
  { key: "marketing.toolbox.copy", available: false },
  { key: "marketing.toolbox.images", available: false },
  { key: "marketing.toolbox.ugc", available: false },
  { key: "marketing.toolbox.social", available: false },
  { key: "marketing.toolbox.seo", available: false },
] as const;

export function FutureToolbox() {
  return (
    <section className="bg-[#F8FAFC] py-20">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("ar", "marketing.toolbox.title")}</h2>
            <p className="mt-4 text-base leading-8 text-slate-600">{t("ar", "marketing.toolbox.body")}</p>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool, index) => (
            <Reveal key={tool.key} delayMs={index * 40}>
              <article
                className={cn(
                  "flex h-full items-center justify-between rounded-xl border px-4 py-4",
                  tool.available
                    ? "border-[#BFDBFE] bg-white"
                    : "border-[#E2E8F0] bg-white/80",
                )}
              >
                <p className="text-sm font-semibold text-[#0F172A]">{t("ar", tool.key)}</p>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                    tool.available ? "bg-[#EFF6FF] text-[#2563EB]" : "bg-[#F1F5F9] text-slate-500",
                  )}
                >
                  {tool.available ? t("ar", "marketing.toolbox.available") : t("ar", "marketing.toolbox.soon")}
                </span>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
