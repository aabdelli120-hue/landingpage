import { t } from "@/lib/i18n";

export default function RefundPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold">{t("ar", "legal.refund.title")}</h1>
      <div className="mt-6 space-y-4 leading-8 text-slate-600">
        <p>إذا فشل التوليد بعد حجز النجوم، يُعاد الرصيد تلقائياً مرة واحدة عبر الخادم.</p>
        <p>حزم النجوم والباقات المدفوعة غير قابلة للاسترجاع بعد منح الرصيد، إلا في حال خطأ تقني مثبت في الدفع.</p>
        <p>الاشتراك ليس تجديداً تلقائياً؛ عند انتهاء الصلاحية يتوقف الاستحقاق دون خصم إضافي.</p>
      </div>
    </article>
  );
}
