import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { getPaymentProvider } from "@/lib/payments";
import { createSupabaseFulfillStore, fulfillWebhookEvent } from "@/lib/payments/fulfill";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature =
    request.headers.get("signature") ??
    request.headers.get("chargily-signature") ??
    request.headers.get("x-signature");
  const provider = getPaymentProvider();
  const isMock = env.paymentsMode === "mock";

  if (!isMock && !provider.verifyWebhook(rawBody, signature)) {
    return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });
  }

  const event = provider.parseWebhook(rawBody);
  const db = createAdminClient();
  const result = await fulfillWebhookEvent(
    createSupabaseFulfillStore(db),
    env.paymentsMode,
    event,
  );
  return NextResponse.json(result);
}
