import { createClient } from "@/lib/supabase/server";
import { tryCreateAdminClient } from "@/lib/supabase/admin";
import type { Locale } from "@/lib/i18n";

export type Plan = {
  id: string;
  slug: string;
  name_ar: string;
  name_fr: string | null;
  name_en: string | null;
  price_dzd: number;
  stars: number;
  bonus_stars: number;
  features: string[];
  is_popular: boolean;
  is_active: boolean;
};

export type StarPackage = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string | null;
  price_dzd: number;
  stars: number;
};

export async function fetchPlans(): Promise<Plan[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("plans")
      .select("id, slug, name_ar, name_fr, name_en, price_dzd, stars, bonus_stars, features, is_popular, is_active")
      .eq("is_active", true)
      .order("sort_order");
    return (data ?? []).map((plan) => ({
      ...plan,
      features: Array.isArray(plan.features) ? (plan.features as string[]) : [],
    }));
  } catch {
    return [];
  }
}

export async function fetchStarPackages(): Promise<StarPackage[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("star_packages")
      .select("id, slug, name_ar, name_en, price_dzd, stars")
      .eq("is_active", true)
      .order("sort_order");
    return data ?? [];
  } catch {
    return [];
  }
}

export async function fetchTemplates() {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("templates")
      .select("slug, name_ar, name_en, description_ar")
      .eq("is_active", true)
      .order("sort_order");
    return data ?? [];
  } catch {
    return [];
  }
}

export function planName(plan: Plan, locale: Locale) {
  if (locale === "fr") return plan.name_fr || plan.name_ar;
  if (locale === "en") return plan.name_en || plan.name_ar;
  return plan.name_ar;
}

function parseJsonNumber(value: unknown, fallback: number) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function creditConfigFromRows(rows: { key: string; value: unknown }[]) {
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return {
    trialStars: parseJsonNumber(map.get("trial_stars"), 0),
    generationCost: parseJsonNumber(map.get("generation_cost_stars"), 100),
  };
}

export async function fetchPublicCreditConfig() {
  const fallback = { trialStars: 0, generationCost: 100 };
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("app_settings")
      .select("key, value")
      .in("key", ["trial_stars", "generation_cost_stars"]);
    if (!error && data && data.length > 0) return creditConfigFromRows(data);
  } catch {
    // Anon may not have SELECT on app_settings; try the service role next.
  }
  try {
    const admin = tryCreateAdminClient();
    if (!admin) return fallback;
    const { data } = await admin
      .from("app_settings")
      .select("key, value")
      .in("key", ["trial_stars", "generation_cost_stars"]);
    if (data && data.length > 0) return creditConfigFromRows(data);
  } catch {
    return fallback;
  }
  return fallback;
}
