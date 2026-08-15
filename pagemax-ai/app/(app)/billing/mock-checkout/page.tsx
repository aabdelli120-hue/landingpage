"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";

function MockCheckoutInner() {
  const params = useSearchParams();
  const paymentId = params.get("paymentId") ?? "";
  const [status, setStatus] = useState<"pending" | "paid" | "failed">("pending");

  async function simulate(next: "paid" | "failed") {
    const response = await fetch("/api/payments/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-mock-webhook": "1" },
      body: JSON.stringify({
        id: `mock_evt_${paymentId}_${next}`,
        type: "checkout.updated",
        paymentId,
        status: next,
      }),
    });
    if (!response.ok) {
      toast.error(t("ar", "common.error"));
      return;
    }
    setStatus(next);
    toast.success(next === "paid" ? t("ar", "mockCheckout.success") : t("ar", "mockCheckout.failed"));
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 rounded-2xl border border-[#E2E8F0] bg-white p-8">
      <h1 className="text-2xl font-bold">{t("ar", "mockCheckout.title")}</h1>
      <p className="text-sm text-slate-500">{t("ar", "mockCheckout.note")}</p>
      <p className="text-sm">
        الدفع: <code>{paymentId}</code>
      </p>
      <p className="text-sm">الحالة: {status}</p>
      <div className="flex gap-2">
        <Button variant="outline" disabled>
          {t("ar", "mockCheckout.pending")}
        </Button>
        <Button onClick={() => simulate("paid")}>{t("ar", "mockCheckout.success")}</Button>
        <Button variant="danger" onClick={() => simulate("failed")}>
          {t("ar", "mockCheckout.failed")}
        </Button>
      </div>
    </div>
  );
}

export default function MockCheckoutPage() {
  return (
    <Suspense>
      <MockCheckoutInner />
    </Suspense>
  );
}
