import type { AIProvider } from "@/lib/ai/provider";
import type { GenerateFormInput, LandingPageJson, LandingSection } from "@/lib/ai/schema";

function splitLines(value: string | undefined) {
  return (value ?? "")
    .split(/\n|•|-/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 6);
}

function parseTestimonials(raw: string | undefined) {
  if (!raw?.trim()) return [];
  return raw
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((quote) => ({ quote }))
    .slice(0, 4);
}

export class MockAIProvider implements AIProvider {
  async generateLandingJson(input: GenerateFormInput): Promise<LandingPageJson> {
    const benefits = splitLines(input.mainBenefits);
    const features = splitLines(input.features);
    const problems = splitLines(input.problemsSolved);
    const testimonials = parseTestimonials(input.testimonials);
    const cta = input.cta || "اطلب الآن";
    const image = input.imageUrls[0];

    const sections: LandingSection[] = [
      {
        type: "hero",
        headline: input.productName,
        subheadline: input.description || input.mainBenefits || undefined,
        cta,
        badge: input.discount || undefined,
        imageUrl: image,
      },
      {
        type: "product_showcase",
        title: "صور المنتج",
        imageUrls: input.imageUrls,
      },
    ];

    if (benefits.length) {
      sections.push({
        type: "benefits",
        title: "لماذا هذا المنتج",
        items: benefits.map((title) => ({ title })),
      });
    }

    if (problems.length) {
      sections.push({
        type: "problem",
        title: "المشكلة",
        items: problems,
      });
      sections.push({
        type: "solution",
        title: "الحل",
        body: `${input.productName} صُمّم لمعالجة هذه النقاط اعتماداً على وصفك.`,
      });
    }

    if (features.length) {
      sections.push({
        type: "features",
        title: "المميزات",
        items: features.map((title) => ({ title })),
      });
    }

    sections.push({
      type: "how_it_works",
      title: "كيف تطلب",
      steps: [
        { title: "تواصل معنا", body: "عبر واتساب أو الهاتف." },
        { title: "أكّد الطلب", body: "نراجع التفاصيل والتوصيل." },
        { title: "استلم منتجك", body: input.deliveryInfo || "حسب سياسة المتجر." },
      ],
    });

    sections.push({
      type: "offer",
      title: input.offer || "العرض",
      price: `${input.price} ${input.currency}`,
      oldPrice: input.oldPrice ? `${input.oldPrice} ${input.currency}` : undefined,
      discount: input.discount || undefined,
      details: input.offer || undefined,
      cta,
    });

    if (input.warranty) {
      sections.push({ type: "guarantee", title: "الضمان", body: input.warranty });
    }

    if (testimonials.length) {
      sections.push({ type: "testimonials", title: "آراء العملاء", items: testimonials });
    }

    sections.push({
      type: "faq",
      title: "أسئلة",
      items: [
        {
          question: "ما السعر؟",
          answer: `${input.price} ${input.currency}`,
        },
        ...(input.deliveryInfo
          ? [{ question: "كيف يتم التوصيل؟", answer: input.deliveryInfo }]
          : []),
        ...(input.paymentMethod
          ? [{ question: "طرق الدفع؟", answer: input.paymentMethod }]
          : []),
      ],
    });

    sections.push({
      type: "cta",
      headline: cta,
      body: `${input.productName} — ${input.price} ${input.currency}`,
      cta,
    });

    sections.push({
      type: "store_info",
      storeName: input.storeName,
      phone: input.phone,
      whatsapp: input.whatsapp,
      facebookUrl: input.facebookUrl,
      instagramUrl: input.instagramUrl,
      storeUrl: input.storeUrl,
      deliveryInfo: input.deliveryInfo,
      paymentMethod: input.paymentMethod,
    });

    sections.push({
      type: "contact",
      title: "تواصل",
      phone: input.phone,
      whatsapp: input.whatsapp,
      cta,
    });

    return {
      theme: {
        template: input.templateSlug && input.templateSlug !== "auto" ? input.templateSlug : "arabic-ecommerce",
        direction: input.locale === "ar" ? "rtl" : "ltr",
      },
      colorPalette: {
        primary: "#2563EB",
        secondary: "#0F172A",
        background: "#F8FAFC",
        surface: "#FFFFFF",
        text: "#0F172A",
        muted: "#475569",
      },
      productFacts: {
        productName: input.productName,
        price: input.price,
        currency: input.currency,
        oldPrice: input.oldPrice || undefined,
        storeName: input.storeName || undefined,
        images: input.imageUrls,
        cta,
        phone: input.phone || undefined,
        whatsapp: input.whatsapp || undefined,
        facebookUrl: input.facebookUrl || undefined,
        instagramUrl: input.instagramUrl || undefined,
        storeUrl: input.storeUrl || undefined,
      },
      sections,
    };
  }
}
