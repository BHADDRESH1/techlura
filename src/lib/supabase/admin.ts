import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseServiceEnv } from "./env";

export function createAdminClient() {
  const { url, serviceRoleKey, isConfigured } = getSupabaseServiceEnv();
  if (!isConfigured) {
    return null;
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
