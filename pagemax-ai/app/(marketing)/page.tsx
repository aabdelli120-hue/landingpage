import Link from "next/link";
import { ArrowLeft, Check, Star, Wallet } from "lucide-react";
import { fetchPlans, fetchPublicCreditConfig, planName } from "@/lib/catalog";
import { formatDzd, formatStars } from "@/lib/utils";
import { t } from "@/lib/i18n";
import { MarketingHero } from "@/components/marketing/hero";
import { MagicTransformation } from "@/components/marketing/magic";
import { LandingShowcase } from "@/components/marketing/showcase";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { FeatureGrid } from "@/components/marketing/features";
import { FutureToolbox } from "@/components/marketing/toolbox";
import { Reveal } from "@/components/marketing/reveal";
import { CountUp } from "@/components/marketing/count-up";

export default async function MarketingPage() {
  const [plans, credits] = await Promise.all([fetchPlans(), fetchPublicCreditConfig()]);
  const { trialStars, generationCost } = credits;

  return (
    <main>
      <MarketingHero generationCost={generationCost} />
      <MagicTransformation />

      <section className="bg-[#F8FAFC] py-24">
        <Reveal>
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              {t("ar", "marketing.trust.title")}
            </h2>
            <p className="mt-6 text-lg leading-9 text-slate-600">{t("ar", "marketing.trust.body")}</p>
          </div>
        </Reveal>
      </section>

      <LandingShowcase />
      <HowItWorks />
      <FeatureGrid />

      <section id="pricing" className="scroll-mt-24 border-y border-[#E2E8F0] bg-white py-20">
        <div className="mx-auto max-w-7xl px-4">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3 py-1 text-sm font-semibold text-[#2563EB]">
                <Star className="size-4 fill-current" />
                {t("ar", "marketing.stars.title")}
              </div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("ar", "marketing.pricing.title")}</h2>
              <p className="mt-4 text-base leading-8 text-slate-600">{t("ar", "marketing.stars.body")}</p>
              <p className="mt-2 text-sm text-slate-500">{t("ar", "marketing.pricing.body")}</p>
            </div>
          </Reveal>

          {plans.length === 0 ? (
            <p className="mt-10 text-center text-slate-500">{t("ar", "marketing.pricing.empty")}</p>
          ) : (
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {plans.map((plan) => {
                const pages =
                  generationCost > 0 ? Math.floor((plan.stars + plan.bonus_stars) / generationCost) : 0;
                const recommended = plan.is_popular;
                return (
                  <Reveal key={plan.id}>
                    <article
                      className={`flex h-full flex-col rounded-xl border p-6 ${
                        recommended
                          ? "border-[#2563EB] bg-white shadow-[0_16px_40px_-28px_rgba(37,99,235,0.7)]"
                          : "border-[#E2E8F0] bg-white"
                      }`}
                    >
                      <div className="mb-3 min-h-4">
                        {recommended ? (
                          <p className="text-xs font-semibold text-[#2563EB]">
                            {t("ar", "marketing.pricing.popular")}
                          </p>
                        ) : null}
                      </div>
                      <h3 className="text-xl font-bold">{planName(plan, "ar")}</h3>
                      <p className="mt-3 text-3xl font-extrabold tracking-tight">
                        {formatDzd(plan.price_dzd)}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">{t("ar", "marketing.pricing.month")}</p>
                      <p className="mt-5 text-2xl font-bold text-[#0F172A]">
                        <CountUp value={plan.stars + plan.bonus_stars} />{" "}
                        <span className="text-base font-semibold text-slate-500">
                          {t("ar", "marketing.pricing.stars")}
                        </span>
                      </p>
                      {pages > 0 ? (
                        <p className="mt-1 text-sm text-slate-500">
                          {formatStars(pages)}
                          {t("ar", "marketing.stars.pages")}
                        </p>
                      ) : null}
                      <ul className="mt-6 flex-1 space-y-2 text-sm text-slate-600">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2">
                            <Check className="mt-0.5 size-4 shrink-0 text-[#16A34A]" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <Link
                        href="/login"
                        className={`mt-6 inline-flex w-full items-center justify-center rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                          recommended
                            ? "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                            : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {t("ar", "marketing.pricing.cta")}
                      </Link>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
          <p className="mt-6 text-center text-sm text-slate-500">{t("ar", "marketing.pricing.note")}</p>
        </div>
      </section>

      <FutureToolbox />

      <section id="faq" className="scroll-mt-24 bg-white py-20">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-center text-3xl font-bold">{t("ar", "marketing.faq.title")}</h2>
          <div className="mt-10 space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <details key={n} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <summary className="cursor-pointer font-semibold">{t("ar", `marketing.faq.${n}.q`)}</summary>
                <p className="mt-3 text-sm leading-6 text-slate-600">{t("ar", `marketing.faq.${n}.a`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#0F172A] py-20 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">{t("ar", "marketing.cta.title")}</h2>
          <Link
            href="/login"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 font-semibold transition-colors hover:bg-[#1D4ED8]"
          >
            {t("ar", "marketing.cta.button")}
            <ArrowLeft className="size-4" />
          </Link>
          {trialStars > 0 ? (
            <p className="mt-4 text-sm text-white/70">{t("ar", "marketing.cta.trial", { stars: trialStars })}</p>
          ) : null}
        </div>
      </section>

      <footer className="border-t border-[#E2E8F0] bg-white py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-4">
          <div>
            <p className="font-bold">PageMax AI</p>
            <p className="mt-2 text-sm text-slate-500">{t("ar", "brand.tagline")}</p>
          </div>
          <div>
            <p className="text-sm font-semibold">{t("ar", "footer.product")}</p>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <a href="#how" className="block">
                {t("ar", "nav.how")}
              </a>
              <a href="#examples" className="block">
                {t("ar", "nav.examples")}
              </a>
              <a href="#pricing" className="block">
                {t("ar", "nav.pricing")}
              </a>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">{t("ar", "footer.legal")}</p>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <Link href="/terms" className="block">
                {t("ar", "footer.terms")}
              </Link>
              <Link href="/privacy" className="block">
                {t("ar", "footer.privacy")}
              </Link>
              <Link href="/refund" className="block">
                {t("ar", "footer.refund")}
              </Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">{t("ar", "footer.company")}</p>
            <Link href="/contact" className="mt-3 block text-sm text-slate-600">
              {t("ar", "footer.contact")}
            </Link>
            <p className="mt-4 flex items-center gap-1 text-xs text-slate-400">
              <Wallet className="size-3" />
              {t("ar", "footer.noAutorenew")}
            </p>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} PageMax AI. {t("ar", "footer.rights")}
        </p>
      </footer>
    </main>
  );
}
