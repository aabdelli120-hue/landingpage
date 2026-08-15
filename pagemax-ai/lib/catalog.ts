import { createClient } from "@/lib/supabase/server";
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
