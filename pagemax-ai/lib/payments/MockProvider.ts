import { env } from "@/lib/env";
import type { PaymentProvider } from "@/lib/payments/PaymentProvider";
import type { CheckoutSession, CreateCheckoutInput, WebhookEvent } from "@/lib/payments/types";

export class MockPaymentProvider implements PaymentProvider {
  async createCheckout(input: CreateCheckoutInput): Promise<CheckoutSession> {
    const checkoutUrl = `${env.appUrl}/billing/mock-checkout?paymentId=${encodeURIComponent(input.paymentId)}`;
    return {
      id: `mock_${input.paymentId}`,
      paymentId: input.paymentId,
      checkoutUrl,
      amountDzd: input.amountDzd,
      currency: input.currency,
      provider: "mock",
    };
  }

  verifyWebhook(_rawBody: string, _signature: string | null): boolean {
    return true;
  }

  parseWebhook(rawBody: string): WebhookEvent {
    const payload = JSON.parse(rawBody) as {
      id?: string;
      type?: string;
      paymentId?: string;
      status?: WebhookEvent["status"];
    };
    return {
      id: payload.id ?? `evt_${payload.paymentId ?? "unknown"}`,
      type: payload.type ?? "checkout.updated",
      paymentId: payload.paymentId,
      checkoutId: payload.paymentId,
      status: payload.status ?? "paid",
      raw: payload,
    };
  }
}
