import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { t } from "@/lib/i18n";
import { BrowserFrame } from "@/components/marketing/browser-frame";
import { MiniLandingPage, getTheme } from "@/components/marketing/mini-landings";

function HighlightTitle({ title, highlight }: { title: string; highlight: string }) {
  const index = title.indexOf(highlight);
  if (index < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, index)}
      <span className="text-[#2563EB]">{highlight}</span>
      {title.slice(index + highlight.length)}
    </>
  );
}

export function MarketingHero({ generationCost }: { generationCost: number }) {
  const title = t("ar", "marketing.hero.title");
  const highlight = t("ar", "marketing.hero.highlight");

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 right-0 h-80 w-80 rounded-full bg-[#EFF6FF] blur-3xl" />
        <div className="absolute bottom-10 left-0 h-56 w-56 rounded-full bg-[#F5F3FF] blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:py-20">
        <div>
          <h1 className="max-w-xl text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl sm:leading-[1.15] lg:text-[3.35rem]">
            <HighlightTitle title={title} highlight={highlight} />
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            {t("ar", "marketing.hero.sub")}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              {t("ar", "marketing.hero.cta")}
              <ArrowLeft className="size-4" />
            </Link>
            <a
              href="#how"
              className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-6 py-3 text-base font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              {t("ar", "marketing.hero.secondary")}
            </a>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
            <Star className="size-4 fill-[#2563EB] text-[#2563EB]" />
            {t("ar", "marketing.hero.note", { cost: generationCost })}
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute -top-3 right-2 z-10 hidden pagemax-float rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0F172A] shadow-sm sm:block">
            {t("ar", "marketing.hero.chip.ai")}
          </div>
          <div className="absolute top-16 -left-2 z-10 hidden pagemax-float pagemax-float-delay rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#7C3AED] shadow-sm sm:block">
            {t("ar", "marketing.hero.chip.size")}
          </div>
          <div className="absolute bottom-16 -right-2 z-10 pagemax-float rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0F172A] shadow-sm">
            {t("ar", "marketing.hero.chip.ads")}
          </div>
          <div className="absolute -bottom-2 left-6 z-10 pagemax-float pagemax-float-delay rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#2563EB] shadow-sm">
            {t("ar", "marketing.hero.chip.stars", { cost: generationCost })}
          </div>
          <BrowserFrame heightClassName="h-[22rem] sm:h-[28rem] lg:h-[32rem]">
            <MiniLandingPage theme={getTheme("fashion")} />
          </BrowserFrame>
        </div>
      </div>
    </section>
  );
}
