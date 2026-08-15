import { describe, expect, it } from "vitest";
import { generateFormSchema, landingPageJsonSchema } from "@/lib/ai/schema";
import { MockAIProvider } from "@/lib/ai/mock";
import { sanitizeAiOutput } from "@/lib/ai/sanitize-output";

const sampleInput = {
  productName: "سماعة أذن",
  price: "4500",
  currency: "DA",
  cta: "اطلب الآن",
  storeName: "متجر النور",
  imageUrls: ["https://example.com/p.jpg"],
  locale: "ar" as const,
};

describe("landing schema", () => {
  it("accepts generate form with required product facts", () => {
    const parsed = generateFormSchema.parse(sampleInput);
    expect(parsed.productName).toBe("سماعة أذن");
    expect(parsed.imageUrls).toHaveLength(1);
  });

  it("rejects missing product name", () => {
    expect(() => generateFormSchema.parse({ ...sampleInput, productName: "" })).toThrow();
  });

  it("mock output matches schema and never invents testimonials", async () => {
    const json = await new MockAIProvider().generateLandingJson(generateFormSchema.parse(sampleInput));
    const sanitized = sanitizeAiOutput(json, generateFormSchema.parse(sampleInput));
    const parsed = landingPageJsonSchema.parse(sanitized);
    expect(parsed.productFacts.productName).toBe("سماعة أذن");
    expect(parsed.productFacts.price).toBe("4500");
    expect(parsed.sections.some((s) => s.type === "testimonials")).toBe(false);
  });
});
