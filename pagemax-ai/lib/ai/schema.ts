import { z } from "zod";

export const generateFormSchema = z.object({
  productName: z.string().trim().min(2).max(120),
  category: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().max(4000).optional().default(""),
  mainBenefits: z.string().trim().max(2000).optional().default(""),
  price: z.string().trim().min(1).max(40),
  currency: z.string().trim().min(1).max(12).default("DA"),
  oldPrice: z.string().trim().max(40).optional().default(""),
  discount: z.string().trim().max(80).optional().default(""),
  offer: z.string().trim().max(500).optional().default(""),
  cta: z.string().trim().max(80).optional().default("اطلب الآن"),
  targetAudience: z.string().trim().max(500).optional().default(""),
  problemsSolved: z.string().trim().max(2000).optional().default(""),
  features: z.string().trim().max(2000).optional().default(""),
  materials: z.string().trim().max(500).optional().default(""),
  colors: z.string().trim().max(200).optional().default(""),
  sizes: z.string().trim().max(200).optional().default(""),
  warranty: z.string().trim().max(400).optional().default(""),
  deliveryInfo: z.string().trim().max(400).optional().default(""),
  paymentMethod: z.string().trim().max(200).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  whatsapp: z.string().trim().max(40).optional().default(""),
  facebookUrl: z.string().trim().max(300).optional().default(""),
  instagramUrl: z.string().trim().max(300).optional().default(""),
  storeUrl: z.string().trim().max(300).optional().default(""),
  storeName: z.string().trim().max(120).optional().default(""),
  customerObjections: z.string().trim().max(1000).optional().default(""),
  toneOfVoice: z.string().trim().max(200).optional().default(""),
  testimonials: z.string().trim().max(2000).optional().default(""),
  imageUrls: z.array(z.string().min(1)).min(1).max(8),
  templateSlug: z.string().trim().max(80).optional().default("auto"),
  locale: z.enum(["ar", "fr", "en"]).default("ar"),
  productId: z.string().uuid().optional(),
  emailOnComplete: z.boolean().optional().default(false),
  emailTo: z.string().email().optional(),
});

export type GenerateFormInput = z.infer<typeof generateFormSchema>;

const colorPaletteSchema = z.object({
  primary: z.string(),
  secondary: z.string().optional().default("#0F172A"),
  background: z.string().optional().default("#F8FAFC"),
  surface: z.string().optional().default("#FFFFFF"),
  text: z.string().optional().default("#0F172A"),
  muted: z.string().optional().default("#475569"),
  accent: z.string().optional(),
});

export const productFactsSchema = z.object({
  productName: z.string().min(1),
  price: z.string().min(1),
  currency: z.string().optional().default("DA"),
  oldPrice: z.string().optional(),
  storeName: z.string().optional(),
  images: z.array(z.string()).min(1),
  cta: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  facebookUrl: z.string().optional(),
  instagramUrl: z.string().optional(),
  storeUrl: z.string().optional(),
});

const sectionBase = {
  id: z.string().optional(),
};

export const heroSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("hero"),
  headline: z.string(),
  subheadline: z.string().optional(),
  cta: z.string().optional(),
  badge: z.string().optional(),
  imageUrl: z.string().optional(),
});

export const benefitsSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("benefits"),
  title: z.string().optional(),
  items: z.array(z.object({ title: z.string(), body: z.string().optional() })).default([]),
});

export const productShowcaseSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("product_showcase"),
  title: z.string().optional(),
  imageUrls: z.array(z.string()).default([]),
  caption: z.string().optional(),
});

export const problemSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("problem"),
  title: z.string().optional(),
  body: z.string().optional(),
  items: z.array(z.string()).optional(),
});

export const solutionSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("solution"),
  title: z.string().optional(),
  body: z.string().optional(),
  items: z.array(z.string()).optional(),
});

export const featuresSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("features"),
  title: z.string().optional(),
  items: z.array(z.object({ title: z.string(), body: z.string().optional() })).default([]),
});

export const howItWorksSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("how_it_works"),
  title: z.string().optional(),
  steps: z.array(z.object({ title: z.string(), body: z.string().optional() })).default([]),
});

export const comparisonSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("comparison"),
  title: z.string().optional(),
  leftTitle: z.string().optional(),
  rightTitle: z.string().optional(),
  rows: z.array(z.object({ label: z.string(), left: z.string(), right: z.string() })).default([]),
});

export const offerSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("offer"),
  title: z.string().optional(),
  price: z.string().optional(),
  oldPrice: z.string().optional(),
  discount: z.string().optional(),
  details: z.string().optional(),
  cta: z.string().optional(),
});

export const pricingSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("pricing"),
  title: z.string().optional(),
  price: z.string(),
  oldPrice: z.string().optional(),
  note: z.string().optional(),
  cta: z.string().optional(),
});

export const testimonialsSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("testimonials"),
  title: z.string().optional(),
  items: z.array(
    z.object({
      quote: z.string(),
      name: z.string().optional(),
      city: z.string().optional(),
    }),
  ).default([]),
});

export const faqSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("faq"),
  title: z.string().optional(),
  items: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
});

export const guaranteeSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("guarantee"),
  title: z.string().optional(),
  body: z.string().optional(),
});

export const urgencySectionSchema = z.object({
  ...sectionBase,
  type: z.literal("urgency"),
  title: z.string().optional(),
  body: z.string().optional(),
});

export const socialProofSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("social_proof"),
  title: z.string().optional(),
  items: z.array(z.string()).default([]),
});

export const ctaSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("cta"),
  headline: z.string(),
  body: z.string().optional(),
  cta: z.string().optional(),
});

export const storeInfoSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("store_info"),
  storeName: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  facebookUrl: z.string().optional(),
  instagramUrl: z.string().optional(),
  storeUrl: z.string().optional(),
  deliveryInfo: z.string().optional(),
  paymentMethod: z.string().optional(),
});

export const contactSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("contact"),
  title: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  cta: z.string().optional(),
});

export const landingSectionSchema = z.discriminatedUnion("type", [
  heroSectionSchema,
  benefitsSectionSchema,
  productShowcaseSectionSchema,
  problemSectionSchema,
  solutionSectionSchema,
  featuresSectionSchema,
  howItWorksSectionSchema,
  comparisonSectionSchema,
  offerSectionSchema,
  pricingSectionSchema,
  testimonialsSectionSchema,
  faqSectionSchema,
  guaranteeSectionSchema,
  urgencySectionSchema,
  socialProofSectionSchema,
  ctaSectionSchema,
  storeInfoSectionSchema,
  contactSectionSchema,
]);

export const landingPageJsonSchema = z.object({
  theme: z.object({
    template: z.string().optional().default("arabic-ecommerce"),
    direction: z.enum(["rtl", "ltr"]).optional().default("rtl"),
    fontStyle: z.string().optional(),
  }),
  colorPalette: colorPaletteSchema,
  productFacts: productFactsSchema,
  sections: z.array(landingSectionSchema).min(1),
});

export type LandingPageJson = z.infer<typeof landingPageJsonSchema>;
export type LandingSection = z.infer<typeof landingSectionSchema>;
export type ProductFacts = z.infer<typeof productFactsSchema>;
export type ColorPalette = z.infer<typeof colorPaletteSchema>;
