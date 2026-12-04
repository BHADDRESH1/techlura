/**
 * Secure Single-Admin Provisioning Script
 *
 * Provisions the single TECHLURA Admin account using Supabase Service Role Key.
 * Refuses to create a second admin account if one already exists.
 *
 * Usage:
 *   node --env-file=.env.local scripts/seed-admin.mjs
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
const adminFullName =
  process.env.ADMIN_FULL_NAME?.trim() || "Amudala Bhaddresh";

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
  );
  process.exit(1);
}

let parsedUrl;
try {
  parsedUrl = new URL(supabaseUrl);
  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error("Protocol must be https:// or http://");
  }
} catch (err) {
  console.error(
    `Invalid NEXT_PUBLIC_SUPABASE_URL: ${err instanceof Error ? err.message : String(err)}`
  );
  process.exit(1);
}

if (!adminEmail || !adminPassword) {
  console.error("Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables.");
  process.exit(1);
}

if (adminPassword.length < 10) {
  console.error(
    "ADMIN_PASSWORD must be at least 10 characters for production security."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function verifyConnectivity() {
  try {
    const res = await fetch(`${parsedUrl.origin}/auth/v1/health`, {
      method: "GET",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok && res.status >= 500) {
      console.warn(
        `Supabase health endpoint returned HTTP ${res.status}; continuing with query...`
      );
    }
  } catch (err) {
    const cause = err && typeof err === "object" ? err.cause : null;
    const code = cause && typeof cause === "object" ? cause.code : undefined;
    const reason =
      cause && typeof cause === "object" && cause.message
        ? cause.message
        : err instanceof Error
          ? err.message
          : String(err);

    console.error(
      `Cannot reach Supabase host (${parsedUrl.host}): ${code || "FETCH_FAILED"} (${reason}).`
    );
    if (code === "ECONNRESET") {
      console.error(
        "TLS/HTTPS connection was reset by the network or firewall. Verify that your network/firewall/ISP is not blocking *.supabase.co (or switch to an unrestricted network / have your network admin allowlist the host)."
      );
    }
    process.exit(1);
  }
}

async function findExistingAuthUserByEmail(email) {
  let page = 1;
  const perPage = 200;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error) {
      throw new Error(`Failed to list auth users: ${error.message}`);
    }
    const users = data?.users || [];
    const matched = users.find((u) => u.email?.toLowerCase() === email);
    if (matched) return matched;
    if (users.length < perPage) return null;
    page += 1;
  }
}

async function main() {
  await verifyConnectivity();

  // 1. Check if an admin profile already exists
  const { data: existingAdmins, error: checkError } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("role", "admin");

  if (checkError) {
    console.error("Failed to query profiles:", checkError.message);
    process.exit(1);
  }

  if (existingAdmins && existingAdmins.length > 0) {
    const existing = existingAdmins[0];
    console.log(
      `Admin account already provisioned (${existing.email}). Single-admin policy enforced; no duplicate admin created.`
    );
    process.exit(0);
  }

  // 2. Create auth user via Admin API (email_confirm: true)
  const { data: createdUser, error: createError } =
    await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: {
        full_name: adminFullName,
      },
    });

  let userId = createdUser?.user?.id;

  if (createError) {
    const matched = await findExistingAuthUserByEmail(adminEmail);
    if (!matched) {
      console.error("Failed to create admin auth user:", createError.message);
      process.exit(1);
    }
    userId = matched.id;
  }

  if (!userId) {
    console.error("Could not determine admin user ID.");
    process.exit(1);
  }

  // 3. Upsert profile with role = 'admin' (service_role bypasses prevent_role_escalation)
  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      id: userId,
      full_name: adminFullName,
      email: adminEmail,
      role: "admin",
    },
    { onConflict: "id" }
  );

  if (profileError) {
    console.error("Failed to set admin profile:", profileError.message);
    process.exit(1);
  }

  console.log(`Successfully provisioned single TECHLURA admin: ${adminEmail}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
