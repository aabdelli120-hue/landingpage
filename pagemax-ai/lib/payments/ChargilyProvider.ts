import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
import type { PaymentProvider } from "@/lib/payments/PaymentProvider";
import type { CheckoutSession, CreateCheckoutInput, WebhookEvent } from "@/lib/payments/types";

function secret() {
  return env.chargilySecretKey ?? env.chargilyApiKey;
}

function webhookSecret() {
  return env.chargilyWebhookSecret ?? env.chargilySecretKey ?? env.chargilyApiKey;
}

export class ChargilyProvider implements PaymentProvider {
  async createCheckout(input: CreateCheckoutInput): Promise<CheckoutSession> {
    const token = secret();
    if (!token) throw new Error("CHARGILY_SECRET_KEY is required when PAYMENTS_MODE=chargily.");

    const mode = env.chargilyMode === "live" ? "live" : "test";
    const response = await fetch(`https://pay.chargily.net/${mode}/api/v2/checkouts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: input.amountDzd,
        currency: input.currency.toLowerCase(),
        success_url: input.successUrl,
        failure_url: input.failureUrl,
        webhook_endpoint: input.webhookUrl,
        description: input.description,
        metadata: {
          ...input.metadata,
          payment_id: input.paymentId,
        },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Chargily checkout failed: ${response.status} ${text}`);
    }

    const data = (await response.json()) as {
      id: string;
      checkout_url?: string;
      url?: string;
    };

    return {
      id: data.id,
      paymentId: input.paymentId,
      checkoutUrl: data.checkout_url ?? data.url ?? "",
      amountDzd: input.amountDzd,
      currency: input.currency,
      provider: "chargily",
    };
  }

  verifyWebhook(rawBody: string, signature: string | null): boolean {
    const key = webhookSecret();
    if (!key || !signature) return false;
    const digest = createHmac("sha256", key).update(rawBody, "utf8").digest("hex");
    const a = Buffer.from(digest);
    const b = Buffer.from(signature);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  }

  parseWebhook(rawBody: string): WebhookEvent {
    const payload = JSON.parse(rawBody) as {
      id?: string;
      type?: string;
      data?: {
        id?: string;
        status?: string;
        metadata?: { payment_id?: string };
      };
    };
    const checkoutId = payload.data?.id;
    const statusRaw = payload.data?.status;
    const status =
      statusRaw === "paid"
        ? "paid"
        : statusRaw === "failed" || statusRaw === "expired"
          ? "failed"
          : statusRaw === "canceled" || statusRaw === "cancelled"
            ? "cancelled"
            : "pending";

    return {
      id: payload.id ?? checkoutId ?? crypto.randomUUID(),
      type: payload.type ?? "checkout.updated",
      paymentId: payload.data?.metadata?.payment_id,
      checkoutId,
      status,
      raw: payload,
    };
  }
}
