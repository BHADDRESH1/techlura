import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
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
    <PublicShell>
      <section className="py-16 bg-gradient-to-b from-slate-100/80 to-white">
        <div className="techlura-container max-w-md">
          <SupabaseConfigAlert missingVars={missing} />
          <div className="text-center mb-8">
            <Badge variant="navy">
              <ShieldCheck className="h-3.5 w-3.5" />
              Restricted Access
            </Badge>
            <h1 className="mt-3 text-3xl font-extrabold text-[#0B2545]">
              TECHLURA Admin Portal
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Authorized administrator authentication only. Public admin
              registration is disabled.
            </p>
          </div>

          <Card className="border-[#0B2545]/20 shadow-md">
            <CardHeader>
              <CardTitle>Administrator Sign In</CardTitle>
              <CardDescription>
                Sign in with your provisioned TECHLURA admin credentials.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm mode="admin" />
              <div className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
                Student or intern?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-sky-700 hover:underline"
                >
                  Go to Intern Login
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </PublicShell>
  );
}
