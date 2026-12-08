import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/layout/auth-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoginForm } from "@/components/auth/login-form";
import { SupabaseConfigAlert } from "@/components/ui/supabase-config-alert";
import { getCurrentSession } from "@/lib/auth/session";
import { getSupabaseServiceEnv } from "@/lib/supabase/env";

export const metadata = {
  title: "Admin Login",
};

export default async function AdminLoginPage() {
  const session = await getCurrentSession();
  const { missing } = getSupabaseServiceEnv();
  if (session?.profile?.role === "admin") redirect("/admin/dashboard");
  if (session?.profile?.role === "intern") redirect("/dashboard");

  return (
    <AuthShell
      mode="admin"
      badgeText="Restricted Operations Console"
      headline="TECHLURA Administrator Control Center."
      subheadline="Verify intern UPI enrollments, manage Task & Guidelines PDFs, review GitHub and LinkedIn project links, and issue official certificates."
    >
      <div className="space-y-5">
        <SupabaseConfigAlert missingVars={missing} />
        <div className="space-y-2 text-center lg:text-left">
          <Badge variant="navy">
            <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
            Restricted Access
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2545]">
            Administrator Sign In
          </h1>
          <p className="text-sm text-slate-600">
            Authorized TECHLURA administrator credentials only. Public admin
            registration is disabled.
          </p>
        </div>

        <Card className="border-slate-200/90 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle>Admin Authentication</CardTitle>
            <CardDescription>
              Sign in to open the TECHLURA Admin Console.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm mode="admin" />
            <div className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
              Student or intern?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#1D4ED8] hover:underline"
              >
                Go to Intern Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AuthShell>
  );
}
