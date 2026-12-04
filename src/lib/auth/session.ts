import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Profile } from "@/lib/types/database";

export const getCurrentSession = cache(
  async (): Promise<{
    userId: string;
    email: string;
    profile: Profile | null;
  } | null> => {
    const cookieStore = await cookies();
    const hasAuthCookie = cookieStore
      .getAll()
      .some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));

    if (!hasAuthCookie) {
      return null;
    }

    const supabase = await createClient();
    if (!supabase) return null;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    return {
      userId: user.id,
      email: user.email || "",
      profile: (profile as Profile | null) ?? null,
    };
  }
);

export async function requireIntern() {
  const session = await getCurrentSession();
  if (!session || !session.profile) {
    redirect("/login");
  }
  if (session.profile.role === "admin") {
    redirect("/admin/dashboard");
  }
  return session as { userId: string; email: string; profile: Profile };
}

export async function requireAdmin() {
  const session = await getCurrentSession();
  if (!session || !session.profile || session.profile.role !== "admin") {
    redirect("/admin/login");
  }
  return session as { userId: string; email: string; profile: Profile };
}

export async function assertAdminApi(): Promise<
  | { ok: true; userId: string; profile: Profile }
  | { ok: false; status: number; error: string }
> {
  const session = await getCurrentSession();
  if (!session) {
    return { ok: false, status: 401, error: "Authentication required." };
  }
  if (!session.profile || session.profile.role !== "admin") {
    return { ok: false, status: 403, error: "Administrator access required." };
  }
  return { ok: true, userId: session.userId, profile: session.profile };
}

export async function logAdminAction(
  adminId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, unknown> = {}
) {
  const adminClient = createAdminClient();
  if (!adminClient) return;
  await adminClient.from("admin_audit_logs").insert({
    admin_id: adminId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
  });
}
