import OpenAI from "openai";
import { env } from "@/lib/env";
import type { AIProvider } from "@/lib/ai/provider";
import {
  generateFormSchema,
  landingPageJsonSchema,
  type GenerateFormInput,
  type LandingPageJson,
} from "@/lib/ai/schema";
import { createAdminClient } from "@/lib/supabase/admin";

type AiSettingsRow = {
  system_prompt: string;
  landing_page_prompt: string;
  copywriting_rules: string | null;
  design_rules: string | null;
  forbidden_claims: string | null;
  default_cta: string;
  default_language: string;
  model: string;
  temperature: number;
  max_tokens: number;
};

export class OpenAIProvider implements AIProvider {
  async generateLandingJson(input: GenerateFormInput): Promise<LandingPageJson> {
    if (!env.openaiApiKey) {
      throw new Error("OPENAI_API_KEY is required when AI_MODE=openai.");
    }

    const parsed = generateFormSchema.parse(input);
    const db = createAdminClient();
    const { data: settings } = await db.from("ai_settings").select("*").eq("id", 1).maybeSingle();
    const row = settings as AiSettingsRow | null;

    const model = row?.model || "gpt-4.1-mini";
    const system = [
      row?.system_prompt,
      row?.copywriting_rules,
      row?.design_rules,
      row?.forbidden_claims,
      "Output valid JSON only matching the landing page schema. Never invent testimonials.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const user = [
      row?.landing_page_prompt ?? "Convert the product facts into landing page JSON.",
      `Default CTA: ${row?.default_cta ?? parsed.cta}`,
      `Language: ${parsed.locale}`,
      JSON.stringify(parsed),
    ].join("\n\n");

    const client = new OpenAI({ apiKey: env.openaiApiKey });
    const completion = await client.chat.completions.create({
      model,
      temperature: row?.temperature ?? 0.4,
      max_tokens: row?.max_tokens ?? 4000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) throw new Error("Empty AI response");
    const json = JSON.parse(raw) as unknown;
    return landingPageJsonSchema.parse(json);
  }
}
