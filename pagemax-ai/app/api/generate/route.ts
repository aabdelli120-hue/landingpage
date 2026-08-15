import { NextResponse } from "next/server";
import { isAuthContext, requireApiUser } from "@/lib/auth/require-user";
import { runGenerationPipeline } from "@/lib/generation/pipeline";
import { checkRateLimit, getClientIp, rateLimitKey } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const ctx = await requireApiUser();
  if (!isAuthContext(ctx)) return ctx;
  if (!ctx.workspace) {
    return NextResponse.json({ error: "NO_WORKSPACE" }, { status: 400 });
  }

  const limited = checkRateLimit(rateLimitKey(getClientIp(request.headers), "generate"), 20, 60 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }

  const body = await request.json();
  try {
    const result = await runGenerationPipeline({
      userId: ctx.userId,
      workspaceId: ctx.workspace.id,
      input: {
        ...body,
        storeName: body.storeName || ctx.workspace.name,
        phone: body.phone || ctx.workspace.phone,
        whatsapp: body.whatsapp || ctx.workspace.whatsapp,
        facebookUrl: body.facebookUrl || ctx.workspace.facebook_url,
        instagramUrl: body.instagramUrl || ctx.workspace.instagram_url,
        storeUrl: body.storeUrl || ctx.workspace.store_url,
        deliveryInfo: body.deliveryInfo || ctx.workspace.delivery_info,
        paymentMethod: body.paymentMethod || ctx.workspace.payment_methods,
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "GENERATION_FAILED";
    const refunded = message !== "INSUFFICIENT_STARS" && !message.includes("INSUFFICIENT");
    const status = message.includes("INSUFFICIENT") ? 402 : 400;
    return NextResponse.json(
      {
        error: message.includes("INSUFFICIENT")
          ? "رصيدك غير كافٍ. لم يتم خصم النجوم."
          : refunded
            ? "حدث خطأ أثناء إنشاء الصفحة. تم استرجاع النجوم تلقائياً."
            : "حدث خطأ أثناء إنشاء الصفحة. لم يتم خصم النجوم.",
        code: message,
      },
      { status },
    );
  }
}
