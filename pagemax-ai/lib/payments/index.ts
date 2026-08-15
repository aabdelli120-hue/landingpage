import { env } from "@/lib/env";
import { ChargilyProvider } from "@/lib/payments/ChargilyProvider";
import { MockPaymentProvider } from "@/lib/payments/MockProvider";
import type { PaymentProvider } from "@/lib/payments/PaymentProvider";

export function getPaymentProvider(): PaymentProvider {
  if (env.paymentsMode === "chargily") return new ChargilyProvider();
  return new MockPaymentProvider();
}
