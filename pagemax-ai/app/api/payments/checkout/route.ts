import { NextResponse } from "next/server";
import { isAuthContext, requireApiUser } from "@/lib/auth/require-user";
import { env } from "@/lib/env";
import { getPaymentProvider } from "@/lib/payments";
import { checkRateLimit, getClientIp, rateLimitKey } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { nanoid } from "nanoid";

export async function POST(request: Request) {
  const ctx = await requireApiUser();
  if (!isAuthContext(ctx)) return ctx;
  if (!ctx.workspace) return NextResponse.json({ error: "NO_WORKSPACE" }, { status: 400 });

  const limited = checkRateLimit(rateLimitKey(getClientIp(request.headers), "checkout"), 10, 60 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }

  const body = (await request.json()) as { purpose?: string; planId?: string; packageId?: string };
  const db = createAdminClient();

  let amountDzd = 0;
  let starsToGrant = 0;
  let planId: string | null = null;
  let starPackageId: string | null = null;
  let description = "PageMax AI";

  if (body.purpose === "plan" && body.planId) {
    const { data: plan } = await db
      .from("plans")
      .select("id, price_dzd, stars, bonus_stars, name_ar, is_active")
      .eq("id", body.planId)
      .maybeSingle();
    if (!plan || !plan.is_active) return NextResponse.json({ error: "PLAN_NOT_FOUND" }, { status: 404 });
    amountDzd = plan.price_dzd;
    starsToGrant = plan.stars + plan.bonus_stars;
    planId = plan.id;
    description = `باقة ${plan.name_ar} — صلاحية شهر بدون تجديد تلقائي`;
  } else if (body.purpose === "stars" && body.packageId) {
    const { data: pack } = await db
      .from("star_packages")
      .select("id, price_dzd, stars, name_ar, is_active")
      .eq("id", body.packageId)
      .maybeSingle();
    if (!pack || !pack.is_active) return NextResponse.json({ error: "PACKAGE_NOT_FOUND" }, { status: 404 });
    amountDzd = pack.price_dzd;
    starsToGrant = pack.stars;
    starPackageId = pack.id;
    description = pack.name_ar;
  } else {
    return NextResponse.json({ error: "INVALID_PURPOSE" }, { status: 400 });
  }

  const idempotency = nanoid();
  const { data: payment, error } = await db
    .from("payments")
    .insert({
      workspace_id: ctx.workspace.id,
      user_id: ctx.userId,
      plan_id: planId,
      star_package_id: starPackageId,
      provider: env.paymentsMode,
      amount_dzd: amountDzd,
      currency: "dzd",
      status: "pending",
      purpose: body.purpose,
      stars_to_grant: starsToGrant,
      idempotency_key: idempotency,
    })
    .select("id")
    .single();
  if (error || !payment) return NextResponse.json({ error: error?.message ?? "PAYMENT_CREATE" }, { status: 500 });

  const provider = getPaymentProvider();
  const session = await provider.createCheckout({
    paymentId: payment.id,
    amountDzd,
    currency: "dzd",
    successUrl: `${env.appUrl}/billing?status=success`,
    failureUrl: `${env.appUrl}/billing?status=failed`,
    webhookUrl: `${env.appUrl}/api/payments/webhook`,
    description,
    metadata: { workspaceId: ctx.workspace.id, userId: ctx.userId },
  });

  await db.from("payments").update({ provider_checkout_id: session.id }).eq("id", payment.id);

  return NextResponse.json({ url: session.checkoutUrl, paymentId: payment.id });
}
