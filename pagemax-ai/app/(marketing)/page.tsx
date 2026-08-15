import Link from "next/link";
import { Check, ImageIcon, Sparkles, Star, Upload, Wallet } from "lucide-react";
import { fetchPlans, planName } from "@/lib/catalog";
import { formatDzd, formatStars } from "@/lib/utils";
import { t } from "@/lib/i18n";

export default async function MarketingPage() {
  const plans = await fetchPlans();

  return (
    <main>
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-semibold text-[#2563EB]">
            {t("ar", "marketing.hero.badge")}
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-6xl sm:leading-[1.15]">
            {t("ar", "marketing.hero.title")}
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-600">{t("ar", "marketing.hero.sub")}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/login" className="rounded-xl bg-[#2563EB] px-6 py-3 text-base font-semibold text-white hover:bg-[#1D4ED8]">
              {t("ar", "marketing.hero.cta")}
            </Link>
            <a href="#how" className="rounded-xl border border-[#E2E8F0] bg-white px-6 py-3 text-base font-semibold text-[#0F172A]">
              {t("ar", "marketing.hero.secondary")}
            </a>
          </div>
          <p className="mt-4 text-sm text-slate-500">{t("ar", "marketing.hero.note")}</p>
        </div>
      </section>

      <section id="how" className="border-y border-[#E2E8F0] bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">{t("ar", "marketing.how.title")}</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { icon: Upload, title: t("ar", "marketing.how.1.title"), body: t("ar", "marketing.how.1.body") },
              { icon: Sparkles, title: t("ar", "marketing.how.2.title"), body: t("ar", "marketing.how.2.body") },
              { icon: ImageIcon, title: t("ar", "marketing.how.3.title"), body: t("ar", "marketing.how.3.body") },
            ].map((item, i) => (
              <div key={item.title} className="rounded-2xl border border-[#E2E8F0] p-6">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#2563EB]/10 text-[#2563EB]">
                  <item.icon className="size-5" />
                </div>
                <p className="mt-4 text-sm font-semibold text-[#2563EB]">0{i + 1}</p>
                <h3 className="mt-1 text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="examples" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-center text-3xl font-bold">{t("ar", "marketing.examples.title")}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">{t("ar", "marketing.examples.body")}</p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {["منتج فاخر", "عرض مباشر", "تجارة جزائرية"].map((label) => (
            <div key={label} className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
              <div className="aspect-[1080/1400] bg-gradient-to-b from-[#2563EB] to-[#1E40AF] p-6 text-white">
                <p className="text-xs opacity-80">1080×5000</p>
                <p className="mt-24 text-2xl font-bold">{label}</p>
                <p className="mt-2 text-sm opacity-80">معاينة قالب — صور المنتج تُعرض كما هي</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="border-y border-[#E2E8F0] bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">{t("ar", "marketing.features.title")}</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="rounded-2xl border border-[#E2E8F0] p-6">
                <h3 className="text-lg font-semibold">{t("ar", `marketing.features.${n}.title`)}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{t("ar", `marketing.features.${n}.body`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-10">
          <div className="flex items-center gap-3">
            <Star className="size-6 text-[#2563EB]" />
            <h2 className="text-3xl font-bold">{t("ar", "marketing.stars.title")}</h2>
          </div>
          <p className="mt-3 max-w-2xl text-slate-600">{t("ar", "marketing.stars.body")}</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-[#F8FAFC] p-5">
              <p className="text-sm text-slate-500">{t("ar", "marketing.stars.trial")}</p>
              <p className="mt-1 text-2xl font-bold">حسب إعدادات الحساب</p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] p-5">
              <p className="text-sm text-slate-500">{t("ar", "marketing.stars.cost")}</p>
              <p className="mt-1 text-2xl font-bold">حسب قاعدة البيانات</p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] p-5">
              <p className="text-sm text-slate-500">{t("ar", "marketing.stars.server")}</p>
              <p className="mt-1 text-2xl font-bold">حجز ثم تأكيد أو استرجاع</p>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className="border-y border-[#E2E8F0] bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">{t("ar", "marketing.pricing.title")}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">{t("ar", "marketing.pricing.body")}</p>
          {plans.length === 0 ? (
            <p className="mt-10 text-center text-slate-500">{t("ar", "marketing.pricing.empty")}</p>
          ) : (
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-2xl border p-6 ${plan.is_popular ? "border-[#2563EB] shadow-sm" : "border-[#E2E8F0]"}`}
                >
                  {plan.is_popular ? (
                    <p className="mb-3 text-xs font-semibold text-[#2563EB]">{t("ar", "marketing.pricing.popular")}</p>
                  ) : null}
                  <h3 className="text-xl font-bold">{planName(plan, "ar")}</h3>
                  <p className="mt-2 text-3xl font-extrabold">{formatDzd(plan.price_dzd)}</p>
                  <p className="mt-1 text-sm text-slate-500">{t("ar", "marketing.pricing.month")}</p>
                  <p className="mt-4 text-sm">
                    {formatStars(plan.stars)} {t("ar", "marketing.pricing.stars")}
                    {plan.bonus_stars > 0
                      ? ` + ${formatStars(plan.bonus_stars)} ${t("ar", "marketing.pricing.bonus")}`
                      : ""}
                  </p>
                  <ul className="mt-6 space-y-2 text-sm text-slate-600">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 text-[#16A34A]" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/login"
                    className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white"
                  >
                    {t("ar", "marketing.pricing.cta")}
                  </Link>
                </div>
              ))}
            </div>
          )}
          <p className="mt-6 text-center text-sm text-slate-500">{t("ar", "marketing.pricing.note")}</p>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-4 py-20">
        <h2 className="text-center text-3xl font-bold">{t("ar", "marketing.faq.title")}</h2>
        <div className="mt-10 space-y-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <details key={n} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <summary className="cursor-pointer font-semibold">{t("ar", `marketing.faq.${n}.q`)}</summary>
              <p className="mt-3 text-sm leading-6 text-slate-600">{t("ar", `marketing.faq.${n}.a`)}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="border-t border-[#E2E8F0] bg-[#0F172A] py-16 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold">{t("ar", "marketing.cta.title")}</h2>
          <p className="mt-3 text-white/80">{t("ar", "marketing.cta.body")}</p>
          <Link href="/login" className="mt-8 inline-flex rounded-xl bg-[#2563EB] px-6 py-3 font-semibold">
            {t("ar", "marketing.cta.button")}
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#E2E8F0] bg-white py-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-4">
          <div>
            <p className="font-bold">PageMax AI</p>
            <p className="mt-2 text-sm text-slate-500">{t("ar", "brand.tagline")}</p>
          </div>
          <div>
            <p className="text-sm font-semibold">{t("ar", "footer.product")}</p>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <a href="#how" className="block">{t("ar", "nav.how")}</a>
              <a href="#pricing" className="block">{t("ar", "nav.pricing")}</a>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">{t("ar", "footer.legal")}</p>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <Link href="/terms" className="block">{t("ar", "footer.terms")}</Link>
              <Link href="/privacy" className="block">{t("ar", "footer.privacy")}</Link>
              <Link href="/refund" className="block">{t("ar", "footer.refund")}</Link>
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
        <p className="mt-8 text-center text-xs text-slate-400">© {new Date().getFullYear()} PageMax AI. {t("ar", "footer.rights")}</p>
      </footer>
    </main>
  );
}
