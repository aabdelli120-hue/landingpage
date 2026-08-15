import Link from "next/link";
import { t } from "@/lib/i18n";
import { BrowserFrame } from "@/components/marketing/browser-frame";
import { MiniLandingPage, SHOWCASE_THEMES } from "@/components/marketing/mini-landings";
import { Reveal } from "@/components/marketing/reveal";

export function LandingShowcase() {
  return (
    <section id="examples" className="scroll-mt-24 bg-white py-20">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("ar", "marketing.examples.title")}</h2>
            <p className="mt-4 text-base leading-8 text-slate-600">{t("ar", "marketing.examples.body")}</p>
          </div>
        </Reveal>

        <div className="-mx-4 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3 xl:grid-cols-5">
          {SHOWCASE_THEMES.map((theme, index) => (
            <Reveal key={theme.id} delayMs={index * 60} className="min-w-[78%] snap-start sm:min-w-[58%] md:min-w-0">
              <article className="group">
                <div className="relative">
                  <BrowserFrame
                    className="transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_24px_50px_-28px_rgba(15,23,42,0.45)]"
                    heightClassName="h-[22rem]"
                  >
                    <MiniLandingPage theme={theme} />
                  </BrowserFrame>
                  <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden items-center justify-between rounded-lg bg-[#0F172A]/90 px-3 py-2 text-white opacity-0 transition-opacity duration-300 group-hover:pointer-events-auto group-hover:opacity-100 md:flex">
                    <p className="text-xs font-semibold">{t("ar", theme.nameKey)}</p>
                    <Link href="/login" className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F172A]">
                      {t("ar", "marketing.examples.view")}
                    </Link>
                  </div>
                </div>
                <p className="mt-3 text-sm font-semibold text-[#0F172A] md:hidden">{t("ar", theme.nameKey)}</p>
                <Link
                  href="/login"
                  className="mt-2 inline-flex text-sm font-semibold text-[#2563EB] md:hidden"
                >
                  {t("ar", "marketing.examples.view")}
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
