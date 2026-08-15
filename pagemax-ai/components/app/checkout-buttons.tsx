"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Plan, StarPackage } from "@/lib/catalog";
import { planName } from "@/lib/catalog";
import { formatDzd, formatStars } from "@/lib/utils";
import { t } from "@/lib/i18n";

export function CheckoutButtons({
  plans,
  packs,
}: {
  plans: Plan[];
  packs: StarPackage[];
}) {
  async function checkout(body: Record<string, string>) {
    const response = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = (await response.json()) as { url?: string; error?: string };
    if (!response.ok || !payload.url) {
      toast.error(payload.error ?? t("ar", "common.error"));
      return;
    }
    window.location.href = payload.url;
  }

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-4 text-xl font-bold">{t("ar", "billing.plans")}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="font-semibold">{planName(plan, "ar")}</h3>
              <p className="mt-2 text-2xl font-bold">{formatDzd(plan.price_dzd)}</p>
              <p className="text-sm text-slate-500">
                {formatStars(plan.stars + plan.bonus_stars)} {t("ar", "app.stars")}
              </p>
              <p className="mt-2 text-xs text-slate-400">{t("ar", "billing.noAutorenew")}</p>
              <Button className="mt-4 w-full" onClick={() => checkout({ purpose: "plan", planId: plan.id })}>
                {t("ar", "billing.pay")}
              </Button>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-xl font-bold">{t("ar", "billing.buyStars")}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {packs.map((pack) => (
            <div key={pack.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="font-semibold">{pack.name_ar}</h3>
              <p className="mt-2 text-2xl font-bold">{formatDzd(pack.price_dzd)}</p>
              <p className="text-sm text-slate-500">
                {formatStars(pack.stars)} {t("ar", "app.stars")}
              </p>
              <Button className="mt-4 w-full" onClick={() => checkout({ purpose: "stars", packageId: pack.id })}>
                {t("ar", "billing.pay")}
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
