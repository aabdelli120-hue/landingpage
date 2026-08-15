export type LandingThemeId = "beauty" | "electronics" | "home" | "fashion" | "direct";

export type LandingTheme = {
  id: LandingThemeId;
  nameKey: string;
  product: string;
  price: string;
  oldPrice?: string;
  badge: string;
  headline: string;
  sub: string;
  benefits: string[];
  features: string[];
  cta: string;
  guarantee: string;
  palette: {
    bg: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    accentText: string;
    heroBg: string;
    heroText: string;
    photo: string;
  };
};

export const SHOWCASE_THEMES: LandingTheme[] = [
  {
    id: "beauty",
    nameKey: "marketing.examples.beauty",
    product: "سيروم الورد الذهبي",
    price: "4.900 دج",
    oldPrice: "6.500 دج",
    badge: "عناية فاخرة",
    headline: "بشرة أوضح خلال أيام، لا أسابيع.",
    sub: "تركيبة خفيفة تمتص بسرعة وتمنح إشراقاً يومياً.",
    benefits: ["يرطّب دون لمعان", "يناسب البشرة الحساسة", "نتائج تظهر من الأسبوع الأول"],
    features: ["30 مل", "خالي من العطور الثقيلة", "استخدام صباحي ومسائي"],
    cta: "اطلبي الآن",
    guarantee: "تجربة 7 أيام أو استرجاع المبلغ",
    palette: {
      bg: "#F8F1E7",
      surface: "#FFFBF5",
      text: "#3F2E1F",
      muted: "#8A7460",
      accent: "#C6A15B",
      accentText: "#3F2E1F",
      heroBg: "#EFE4D4",
      heroText: "#3F2E1F",
      photo: "linear-gradient(180deg, #E8D5B5, #C6A15B)",
    },
  },
  {
    id: "electronics",
    nameKey: "marketing.examples.electronics",
    product: "سماعة Pulse Pro",
    price: "12.900 دج",
    oldPrice: "16.500 دج",
    badge: "شحن سريع",
    headline: "صوت أوضح. ضجيج أقل.",
    sub: "عزل نشط وبطارية تكفي يوم العمل كاملاً.",
    benefits: ["عزل ضوضاء فعّال", "24 ساعة تشغيل", "اتصال ثابت"],
    features: ["Bluetooth 5.3", "ميكروفون مزدوج", "حقيبة شحن"],
    cta: "اطلب الآن",
    guarantee: "ضمان 12 شهراً",
    palette: {
      bg: "#070B14",
      surface: "#111827",
      text: "#F8FAFC",
      muted: "#94A3B8",
      accent: "#7C3AED",
      accentText: "#FFFFFF",
      heroBg: "#0B1220",
      heroText: "#F8FAFC",
      photo: "linear-gradient(135deg, #1E3A8A, #7C3AED)",
    },
  },
  {
    id: "home",
    nameKey: "marketing.examples.home",
    product: "منظّم المطبخ الذكي",
    price: "3.200 دج",
    badge: "للمنزل",
    headline: "مطبخ مرتب بدون فوضى يومية.",
    sub: "مساحات واضحة لكل شيء تستخدمه كل يوم.",
    benefits: ["توفير مساحة", "سهل التنظيف", "يتحمّل الاستخدام اليومي"],
    features: ["خامات متينة", "تركيب بدون أدوات", "مقاس عملي"],
    cta: "أضف للطلب",
    guarantee: "استبدال خلال 14 يوماً",
    palette: {
      bg: "#F7FBF7",
      surface: "#FFFFFF",
      text: "#14532D",
      muted: "#4B5563",
      accent: "#166534",
      accentText: "#FFFFFF",
      heroBg: "#ECFDF3",
      heroText: "#14532D",
      photo: "linear-gradient(180deg, #BBF7D0, #166534)",
    },
  },
  {
    id: "fashion",
    nameKey: "marketing.examples.fashion",
    product: "جاكيت المدينة",
    price: "8.700 دج",
    oldPrice: "11.000 دج",
    badge: "إصدار محدود",
    headline: "قصة نظيفة. حضور أوضح.",
    sub: "خامة مريحة تصلح للعمل والخروج.",
    benefits: ["قصة مضبوطة", "خامة لا تتجعّد بسهولة", "لون ثابت"],
    features: ["مقاسات S–XL", "جيوب مخفية", "شحن لكل الولايات"],
    cta: "احجز مقاسك",
    guarantee: "تبديل المقاس مجاناً مرة واحدة",
    palette: {
      bg: "#FFFFFF",
      surface: "#FAFAFA",
      text: "#111111",
      muted: "#6B7280",
      accent: "#DC2626",
      accentText: "#FFFFFF",
      heroBg: "#111111",
      heroText: "#FFFFFF",
      photo: "linear-gradient(180deg, #E5E7EB, #111111)",
    },
  },
  {
    id: "direct",
    nameKey: "marketing.examples.direct",
    product: "عرض اليوم: طقم العناية",
    price: "2.490 دج",
    oldPrice: "4.200 دج",
    badge: "ينتهي الليلة",
    headline: "اشتري اليوم. ادفع عند الاستلام.",
    sub: "خصم واضح، توصيل سريع، وطلب بضغطة واحدة.",
    benefits: ["خصم 40%", "الدفع عند الاستلام", "توصيل 24–72 ساعة"],
    features: ["عرض محدود", "كمية محدودة", "دعم واتساب"],
    cta: "اطلب العرض الآن",
    guarantee: "استرجاع إذا المنتج مختلف",
    palette: {
      bg: "#1C1917",
      surface: "#292524",
      text: "#FFF7ED",
      muted: "#D6D3D1",
      accent: "#EA580C",
      accentText: "#FFFFFF",
      heroBg: "#EA580C",
      heroText: "#FFFFFF",
      photo: "linear-gradient(180deg, #FB923C, #9A3412)",
    },
  },
];

export function MiniLandingPage({ theme }: { theme: LandingTheme }) {
  const p = theme.palette;
  return (
    <article className="min-h-[46rem] text-right" style={{ background: p.bg, color: p.text }}>
      <header className="px-5 py-8" style={{ background: p.heroBg, color: p.heroText }}>
        <p className="text-[10px] font-semibold tracking-wide opacity-80">{theme.badge}</p>
        <h3 className="mt-3 text-[22px] leading-snug font-extrabold">{theme.headline}</h3>
        <p className="mt-2 text-[12px] leading-5 opacity-80">{theme.sub}</p>
        <div
          className="mt-5 h-36 rounded-lg"
          style={{ background: p.photo }}
          aria-hidden
        />
        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[20px] font-extrabold">{theme.price}</p>
            {theme.oldPrice ? (
              <p className="text-[11px] line-through opacity-60">{theme.oldPrice}</p>
            ) : null}
          </div>
          <span
            className="rounded-md px-3 py-2 text-[11px] font-bold"
            style={{ background: p.accent, color: p.accentText }}
          >
            {theme.cta}
          </span>
        </div>
      </header>

      <section className="px-5 py-5">
        <p className="text-[13px] font-bold">{theme.product}</p>
        <ul className="mt-3 space-y-2">
          {theme.benefits.map((item) => (
            <li
              key={item}
              className="rounded-md px-3 py-2 text-[12px] leading-5"
              style={{ background: p.surface, color: p.text }}
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="px-5 pb-5">
        <div className="grid grid-cols-3 gap-2">
          {theme.features.map((item) => (
            <div
              key={item}
              className="rounded-md px-2 py-3 text-center text-[10px] leading-4"
              style={{ background: p.surface, color: p.muted }}
            >
              {item}
            </div>
          ))}
        </div>
      </section>

      <footer className="px-5 pb-8">
        <div
          className="rounded-md px-4 py-4 text-center text-[12px] font-semibold"
          style={{ background: p.accent, color: p.accentText }}
        >
          {theme.cta}
        </div>
        <p className="mt-3 text-center text-[10px]" style={{ color: p.muted }}>
          {theme.guarantee}
        </p>
      </footer>
    </article>
  );
}

export function getTheme(id: LandingThemeId) {
  return SHOWCASE_THEMES.find((theme) => theme.id === id) ?? SHOWCASE_THEMES[0];
}
