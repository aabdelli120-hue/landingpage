import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { allowLimitedAdminWithoutServiceRole, env } from "@/lib/env";

export function createAdminClient(): SupabaseClient {
  if (!env.supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is required.");
  }

  if (!env.supabaseServiceRoleKey) {
    if (allowLimitedAdminWithoutServiceRole()) {
      throw new Error(
        "SUPABASE_SERVICE_ROLE_KEY is missing. Mock AI/payments/email can run, but privileged database operations still need the service role.",
      );
    }
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required for this operation.");
  }

  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function tryCreateAdminClient(): SupabaseClient | null {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}
