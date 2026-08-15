import { t } from "@/lib/i18n";

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold">{t("ar", "legal.privacy.title")}</h1>
      <div className="mt-6 space-y-4 leading-8 text-slate-600">
        <p>نجمع بريدك الإلكتروني، بيانات المتجر، صور المنتجات، وسجل التوليد لتقديم الخدمة.</p>
        <p>لا نبيع بياناتك. مفاتيح OpenAI وChargily وService Role لا تُرسل إلى المتصفح أبداً.</p>
        <p>الدفع يمر عبر Chargily Pay. لا نخزّن أرقام البطاقات.</p>
        <p>يمكنك طلب حذف حسابك عبر صفحة الاتصال.</p>
      </div>
    </article>
  );
}
