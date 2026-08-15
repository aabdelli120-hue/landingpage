# PageMax AI

صفحات هبوط إعلانية بالذكاء الاصطناعي للتجار الجزائريين. العربية أولاً، اتجاه RTL، ومقاس إخراج ثابت 1080×5000 JPEG.

## التشغيل السريع

```bash
npm install
copy .env.example .env.local
```

افتح `.env.local` واملأ مفاتيح Supabase على الأقل:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` أو `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

ثم:

```bash
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000).

للتوليد والدفع والرفع إلى التخزين أضف أيضاً `SUPABASE_SERVICE_ROLE_KEY` من لوحة Supabase → Settings → API (مفتاح الخدمة يبقى على الخادم فقط).

ترحيلات `supabase/migrations` جاهزة. إن كان المشروع متصلاً بهذا المستودع فقد طُبّقت الجداول وRLS وبذور الباقات مسبقاً.

## أوضاع المحاكاة (Mock)

القيم الافتراضية في `.env.example`:

| المتغير | القيمة الافتراضية | المعنى |
|---|---|---|
| `AI_MODE` | `mock` | توليد JSON حتمي من حقائق المنتج بدون OpenAI |
| `PAYMENTS_MODE` | `mock` | صفحة `/billing/mock-checkout` بدل Chargily |
| `EMAIL_MODE` | `mock` | طباعة الرابط الموقَّع في السجل بدل Resend |
| `RENDERER_MODE` | `mock` | رسم JPEG عبر `sharp` |

للإنتاج: `AI_MODE=openai` و`PAYMENTS_MODE=chargily` و`EMAIL_MODE=resend`. مفاتيح OpenAI وChargily وService Role تبقى على الخادم فقط.

## المصادقة

في لوحة Supabase فعّل:

1. **Email OTP** (Magic link / OTP)
2. **Google OAuth** مع Redirect URL: `https://YOUR_DOMAIN/auth/callback`

## Chargily

`CHARGILY_SECRET_KEY` و`CHARGILY_WEBHOOK_SECRET` للخادم فقط. لا تضعها في متغيرات `NEXT_PUBLIC_`. الأسعار تُجلب من جداول `plans` و`star_packages` ولا تُؤخذ من العميل.

الباقة تمنح **صلاحية شهر ونجوماً**. لا يوجد تجديد تلقائي ولا خصم شهري متكرر.

## ترقية مشرف

```sql
update public.profiles
set role = 'admin'
where email = 'you@example.com';
```

لا تعتمد على `user_metadata` في JWT لمنح صلاحيات الإدارة.

## الاختبارات

```bash
npm test
```

## ملاحظات أمنية

- النجوم تُحجز وتُؤكد أو تُسترجع على الخادم. المتصفح ليس مصدر الحقيقة.
- صور المنتج تُعرض كما رُفعت، بدون إعادة تصميم.
- لا نخترع شهادات عملاء.
