import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/i18n";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: "user" | "admin";
  preferred_locale: Locale;
  onboarded_at: string | null;
};

export type Workspace = {
  id: string;
  owner_id: string;
  name: string;
  business_type: string | null;
  store_url: string | null;
  wilaya: string | null;
  product_types: string | null;
  preferred_locale: Locale;
  phone: string | null;
  whatsapp: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  delivery_info: string | null;
  payment_methods: string | null;
  return_policy: string | null;
};

function workspaceFromMembership(membership: { workspaces?: unknown } | null): Workspace | null {
  const raw = membership?.workspaces;
  if (!raw) return null;
  if (Array.isArray(raw)) return (raw[0] as Workspace | undefined) ?? null;
  return raw as Workspace;
}

export type AuthContext = {
  userId: string;
  email: string | null;
  profile: Profile;
  workspace: Workspace | null;
  locale: Locale;
};

export async function getSessionUser() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub as string | undefined;
  if (!userId) {
    const { data } = await supabase.auth.getUser();
    return { supabase, user: data.user };
  }
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user ?? { id: userId, email: (claimsData?.claims?.email as string) ?? null } };
}

export async function requireUser(options?: { allowUnonboarded?: boolean }): Promise<AuthContext> {
  const { supabase, user } = await getSessionUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, preferred_locale, onboarded_at")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) redirect("/login");

  if (!profile.onboarded_at && !options?.allowUnonboarded) {
    redirect("/onboarding");
  }

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id, workspaces(*)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  const workspace = workspaceFromMembership(membership);

  return {
    userId: user.id,
    email: profile.email,
    profile: profile as Profile,
    workspace,
    locale: (profile.preferred_locale as Locale) ?? "ar",
  };
}

export async function requireApiUser(): Promise<AuthContext | NextResponse> {
  const { supabase, user } = await getSessionUser();
  if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, preferred_locale, onboarded_at")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id, workspaces(*)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  const workspace = workspaceFromMembership(membership);

  return {
    userId: user.id,
    email: profile.email,
    profile: profile as Profile,
    workspace,
    locale: (profile.preferred_locale as Locale) ?? "ar",
  };
}

export function isAuthContext(value: AuthContext | NextResponse): value is AuthContext {
  return !(value instanceof NextResponse);
}

export async function getOptionalUser() {
  try {
    const { supabase, user } = await getSessionUser();
    if (!user) return null;
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, email, full_name, role, preferred_locale, onboarded_at")
      .eq("id", user.id)
      .maybeSingle();
    return profile ? { user, profile: profile as Profile } : null;
  } catch {
    return null;
  }
}
