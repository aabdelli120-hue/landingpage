import type { SupabaseClient } from "@supabase/supabase-js";
import { grantCredits } from "@/lib/credits/service";
import type { WebhookEvent } from "@/lib/payments/types";

export type FulfillStore = {
  insertEvent: (row: {
    provider: string;
    providerEventId: string;
    eventType: string;
    paymentId: string | null;
    payload: unknown;
  }) => Promise<{ inserted: boolean; alreadyProcessed: boolean }>;
  getPayment: (id: string) => Promise<PaymentRow | null>;
  getPaymentByCheckoutId: (checkoutId: string) => Promise<PaymentRow | null>;
  markPaid: (id: string) => Promise<void>;
  markFailed: (id: string) => Promise<void>;
  activateEntitlement: (input: {
    workspaceId: string;
    userId: string;
    planId: string;
    paymentId: string;
  }) => Promise<void>;
  grantStars: (input: {
    workspaceId: string;
    amount: number;
    type: string;
    paymentId: string;
  }) => Promise<void>;
  notify: (input: { userId: string; title: string; body: string; type: string }) => Promise<void>;
};

export type PaymentRow = {
  id: string;
  workspace_id: string;
  user_id: string;
  plan_id: string | null;
  star_package_id: string | null;
  status: string;
  purpose: string;
  stars_to_grant: number | null;
  provider_checkout_id: string | null;
};

export type FulfillResult =
  | { status: "already_processed" }
  | { status: "ignored" }
  | { status: "paid" }
  | { status: "failed" };

export async function fulfillWebhookEvent(
  store: FulfillStore,
  provider: string,
  event: WebhookEvent,
): Promise<FulfillResult> {
  const inserted = await store.insertEvent({
    provider,
    providerEventId: event.id,
    eventType: event.type,
    paymentId: event.paymentId ?? null,
    payload: event.raw,
  });

  if (inserted.alreadyProcessed) {
    return { status: "already_processed" };
  }

  const payment =
    (event.paymentId ? await store.getPayment(event.paymentId) : null) ??
    (event.checkoutId ? await store.getPaymentByCheckoutId(event.checkoutId) : null);

  if (!payment) return { status: "ignored" };

  if (event.status === "failed" || event.status === "cancelled") {
    if (payment.status !== "paid") await store.markFailed(payment.id);
    return { status: "failed" };
  }

  if (event.status !== "paid") return { status: "ignored" };
  if (payment.status === "paid") return { status: "already_processed" };

  await store.markPaid(payment.id);

  if (payment.purpose === "plan" && payment.plan_id) {
    await store.activateEntitlement({
      workspaceId: payment.workspace_id,
      userId: payment.user_id,
      planId: payment.plan_id,
      paymentId: payment.id,
    });
  }

  if (payment.stars_to_grant && payment.stars_to_grant > 0) {
    await store.grantStars({
      workspaceId: payment.workspace_id,
      amount: payment.stars_to_grant,
      type: payment.purpose === "plan" ? "subscription_bonus" : "purchase",
      paymentId: payment.id,
    });
  }

  await store.notify({
    userId: payment.user_id,
    title: "تم تأكيد الدفع",
    body: "تمت إضافة النجوم إلى رصيدك. الباقة صلاحية شهر وليست تجديداً تلقائياً.",
    type: "payment_paid",
  });

  return { status: "paid" };
}

export function createSupabaseFulfillStore(db: SupabaseClient): FulfillStore {
  return {
    async insertEvent(row) {
      const { error } = await db.from("payment_events").insert({
        provider: row.provider,
        provider_event_id: row.providerEventId,
        event_type: row.eventType,
        payment_id: row.paymentId,
        payload: row.payload,
        processed_at: new Date().toISOString(),
      });
      if (error) {
        if (error.code === "23505") {
          return { inserted: false, alreadyProcessed: true };
        }
        throw error;
      }
      return { inserted: true, alreadyProcessed: false };
    },
    async getPayment(id) {
      const { data } = await db.from("payments").select("*").eq("id", id).maybeSingle();
      return (data as PaymentRow | null) ?? null;
    },
    async getPaymentByCheckoutId(checkoutId) {
      const { data } = await db
        .from("payments")
        .select("*")
        .eq("provider_checkout_id", checkoutId)
        .maybeSingle();
      return (data as PaymentRow | null) ?? null;
    },
    async markPaid(id) {
      await db
        .from("payments")
        .update({ status: "paid", paid_at: new Date().toISOString() })
        .eq("id", id);
    },
    async markFailed(id) {
      await db.from("payments").update({ status: "failed" }).eq("id", id);
    },
    async activateEntitlement(input) {
      const starts = new Date();
      const renews = new Date(starts);
      renews.setDate(renews.getDate() + 30);
      await db.from("subscriptions").insert({
        workspace_id: input.workspaceId,
        user_id: input.userId,
        plan_id: input.planId,
        status: "active",
        starts_at: starts.toISOString(),
        renews_at: renews.toISOString(),
        provider: "manual_entitlement",
        provider_subscription_id: input.paymentId,
      });
    },
    async grantStars(input) {
      await grantCredits({
        workspaceId: input.workspaceId,
        amount: input.amount,
        type: input.type,
        referenceType: "payment",
        referenceId: input.paymentId,
        client: db,
      });
    },
    async notify(input) {
      await db.from("notifications").insert({
        user_id: input.userId,
        title: input.title,
        body: input.body,
        type: input.type,
      });
    },
  };
}
