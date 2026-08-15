export type CheckoutPurpose = "plan" | "stars";

export type CheckoutSession = {
  id: string;
  paymentId: string;
  checkoutUrl: string;
  amountDzd: number;
  currency: string;
  provider: string;
};

export type WebhookEvent = {
  id: string;
  type: string;
  paymentId?: string;
  checkoutId?: string;
  status?: "paid" | "failed" | "cancelled" | "pending";
  raw: unknown;
};

export type CreateCheckoutInput = {
  paymentId: string;
  amountDzd: number;
  currency: string;
  successUrl: string;
  failureUrl: string;
  webhookUrl: string;
  description: string;
  metadata: Record<string, string>;
};
