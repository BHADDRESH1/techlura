export function getSupabasePublicEnv() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();

  const missing: string[] = [];
  if (!url || url.includes("your-project-ref")) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!anonKey || anonKey.includes("your-supabase-anon-key")) {
    missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  return {
    url,
    anonKey,
    missing,
    isConfigured: missing.length === 0,
  };
}

export function getSupabaseServiceEnv() {
  const { url, missing: publicMissing, isConfigured } = getSupabasePublicEnv();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

  const missing = [...publicMissing];
  if (
    !serviceRoleKey ||
    serviceRoleKey.includes("your-supabase-service-role-key")
  ) {
    missing.push("SUPABASE_SERVICE_ROLE_KEY");
  }

  return {
    url,
    serviceRoleKey,
    missing,
    isConfigured: isConfigured && missing.length === 0,
  };
}
