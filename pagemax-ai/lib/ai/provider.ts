import type { GenerateFormInput, LandingPageJson } from "@/lib/ai/schema";

export interface AIProvider {
  generateLandingJson(input: GenerateFormInput): Promise<LandingPageJson>;
}
