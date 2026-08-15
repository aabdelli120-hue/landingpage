export type PaymentsMode = "mock" | "chargily";
export type AiMode = "mock" | "openai";
export type EmailMode = "mock" | "resend";
export type RendererMode = "mock" | "local";
export type ChargilyMode = "test" | "live";

function read(name: string): string | undefined {
  const value = process.env[name];
  if (!value || value.trim() === "") return undefined;
  return value.trim();
}

function mode<T extends string>(name: string, fallback: T, allowed: readonly T[]): T {
  const raw = (read(name) ?? fallback).toLowerCase() as T;
  return allowed.includes(raw) ? raw : fallback;
}

export function getPublicSupabaseKey(): string | undefined {
  return read("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") ?? read("NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

export const env = {
  supabaseUrl: read("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: getPublicSupabaseKey(),
  supabaseServiceRoleKey: read("SUPABASE_SERVICE_ROLE_KEY"),
  openaiApiKey: read("OPENAI_API_KEY"),
  resendApiKey: read("RESEND_API_KEY"),
  chargilyApiKey: read("CHARGILY_API_KEY"),
  chargilySecretKey: read("CHARGILY_SECRET_KEY"),
  chargilyWebhookSecret: read("CHARGILY_WEBHOOK_SECRET"),
  chargilyMode: mode<ChargilyMode>("CHARGILY_MODE", "test", ["test", "live"]),
  appUrl: read("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000",
  paymentsMode: mode<PaymentsMode>("PAYMENTS_MODE", "mock", ["mock", "chargily"]),
  aiMode: mode<AiMode>("AI_MODE", "mock", ["mock", "openai"]),
  emailMode: mode<EmailMode>("EMAIL_MODE", "mock", ["mock", "resend"]),
  rendererMode: mode<RendererMode>("RENDERER_MODE", "mock", ["mock", "local"]),
  adminEmails: (read("ADMIN_EMAILS") ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
};

export function requireSupabasePublicConfig() {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and a publishable/anon key are required.");
  }
  return { url: env.supabaseUrl, key: env.supabaseAnonKey };
}

export function isMockPayments() {
  return env.paymentsMode === "mock";
}

export function isMockAi() {
  return env.aiMode === "mock";
}

export function isMockEmail() {
  return env.emailMode === "mock";
}

export function isMockRenderer() {
  return env.rendererMode === "mock";
}

export function allowLimitedAdminWithoutServiceRole() {
  return isMockPayments() && isMockAi() && isMockEmail();
}
