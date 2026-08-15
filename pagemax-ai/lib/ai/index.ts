import { env } from "@/lib/env";
import { MockAIProvider } from "@/lib/ai/mock";
import { OpenAIProvider } from "@/lib/ai/openai";
import type { AIProvider } from "@/lib/ai/provider";

export function getAIProvider(): AIProvider {
  if (env.aiMode === "openai") return new OpenAIProvider();
  return new MockAIProvider();
}
