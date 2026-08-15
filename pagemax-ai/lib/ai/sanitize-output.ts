import type { GenerateFormInput, LandingPageJson, LandingSection } from "@/lib/ai/schema";
import { landingPageJsonSchema } from "@/lib/ai/schema";

function overwriteSection(section: LandingSection, input: GenerateFormInput): LandingSection {
  switch (section.type) {
    case "hero":
      return {
        ...section,
        headline: input.productName,
        cta: input.cta || section.cta,
        imageUrl: input.imageUrls[0] ?? section.imageUrl,
      };
    case "product_showcase":
      return { ...section, imageUrls: input.imageUrls };
    case "offer":
    case "pricing":
      return {
        ...section,
        price: `${input.price} ${input.currency}`,
        oldPrice: input.oldPrice ? `${input.oldPrice} ${input.currency}` : section.oldPrice,
        cta: input.cta || section.cta,
      };
    case "store_info":
      return {
        ...section,
        storeName: input.storeName || section.storeName,
        phone: input.phone || section.phone,
        whatsapp: input.whatsapp || section.whatsapp,
        facebookUrl: input.facebookUrl || section.facebookUrl,
        instagramUrl: input.instagramUrl || section.instagramUrl,
        storeUrl: input.storeUrl || section.storeUrl,
        deliveryInfo: input.deliveryInfo || section.deliveryInfo,
        paymentMethod: input.paymentMethod || section.paymentMethod,
      };
    case "contact":
      return {
        ...section,
        phone: input.phone || section.phone,
        whatsapp: input.whatsapp || section.whatsapp,
        cta: input.cta || section.cta,
      };
    case "cta":
      return { ...section, cta: input.cta || section.cta };
    case "testimonials":
      if (!input.testimonials?.trim()) {
        return { ...section, items: [] };
      }
      return section;
    default:
      return section;
  }
}

export function sanitizeAiOutput(json: LandingPageJson, input: GenerateFormInput): LandingPageJson {
  const next: LandingPageJson = {
    ...json,
    productFacts: {
      productName: input.productName,
      price: input.price,
      currency: input.currency,
      oldPrice: input.oldPrice || undefined,
      storeName: input.storeName || json.productFacts.storeName,
      images: input.imageUrls,
      cta: input.cta || json.productFacts.cta,
      phone: input.phone || undefined,
      whatsapp: input.whatsapp || undefined,
      facebookUrl: input.facebookUrl || undefined,
      instagramUrl: input.instagramUrl || undefined,
      storeUrl: input.storeUrl || undefined,
    },
    sections: json.sections
      .map((section) => overwriteSection(section, input))
      .filter((section) => {
        if (section.type === "testimonials") return section.items.length > 0;
        return true;
      }),
  };
  return landingPageJsonSchema.parse(next);
}
