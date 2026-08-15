import { describe, expect, it } from "vitest";
import { fulfillWebhookEvent, type FulfillStore, type PaymentRow } from "@/lib/payments/fulfill";

function memoryStore(payment: PaymentRow) {
  const events = new Set<string>();
  const grants: string[] = [];
  let current = { ...payment };
  const store: FulfillStore = {
    async insertEvent(row) {
      const key = `${row.provider}:${row.providerEventId}`;
      if (events.has(key)) return { inserted: false, alreadyProcessed: true };
      events.add(key);
      return { inserted: true, alreadyProcessed: false };
    },
    async getPayment(id) {
      return current.id === id ? current : null;
    },
    async getPaymentByCheckoutId() {
      return current;
    },
    async markPaid() {
      current = { ...current, status: "paid" };
    },
    async markFailed() {
      current = { ...current, status: "failed" };
    },
    async activateEntitlement() {},
    async grantStars() {
      grants.push(current.id);
    },
    async notify() {},
  };
  return { store, grants, getPayment: () => current };
}

describe("webhook idempotency", () => {
  const payment: PaymentRow = {
    id: "pay_1",
    workspace_id: "ws_1",
    user_id: "user_1",
    plan_id: "plan_1",
    star_package_id: null,
    status: "pending",
    purpose: "plan",
    stars_to_grant: 1400,
    provider_checkout_id: "chk_1",
  };

  it("processes a paid event once", async () => {
    const { store, grants } = memoryStore(payment);
    const event = { id: "evt_1", type: "checkout.paid", paymentId: "pay_1", status: "paid" as const, raw: {} };
    const first = await fulfillWebhookEvent(store, "mock", event);
    const second = await fulfillWebhookEvent(store, "mock", event);
    expect(first.status).toBe("paid");
    expect(second.status).toBe("already_processed");
    expect(grants).toHaveLength(1);
  });
});
