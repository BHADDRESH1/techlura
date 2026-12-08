import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/layout/auth-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoginForm } from "@/components/auth/login-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SupabaseConfigAlert } from "@/components/ui/supabase-config-alert";
import { getCurrentSession } from "@/lib/auth/session";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export const metadata = {
  title: "Intern Login",
};

export default async function InternLoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string;
    reset?: string;
    verified?: string;
    code?: string;
    token_hash?: string;
    type?: string;
    error?: string;
    error_description?: string;
  }>;
}) {
  const params = await searchParams;

  if (params.code || params.token_hash || params.error || params.error_description) {
    const callbackQs = new URLSearchParams();
    if (params.code) callbackQs.set("code", params.code);
    if (params.token_hash) callbackQs.set("token_hash", params.token_hash);
    if (params.type) callbackQs.set("type", params.type);
    if (params.error) callbackQs.set("error", params.error);
    if (params.error_description) {
      callbackQs.set("error_description", params.error_description);
    }
    redirect(`/auth/callback?${callbackQs.toString()}`);
  }

  const session = await getCurrentSession();
  const { missing } = getSupabasePublicEnv();
  if (session?.profile?.role === "intern") redirect("/dashboard");
  if (session?.profile?.role === "admin") redirect("/admin/dashboard");

  const safeNext =
    params.next && params.next.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : "/dashboard";

  return (
    <AuthShell
      mode="intern"
      badgeText="Intern Portal"
      headline="Continue your practical internship journey."
      subheadline="Access your unlocked project Task PDFs, official Guidelines, work submission tracker, and verified completion certificates."
    >
      <div className="space-y-5">
        <SupabaseConfigAlert missingVars={missing} />
        <div className="space-y-2 text-center lg:text-left">
          <Badge variant="cyan">Student Intern Access</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2545]">
            Sign in to Intern Portal
          </h1>
          <p className="text-sm text-slate-600">
            Enter your registered email and password below.
          </p>
        </div>

        <Card className="border-slate-200/90">
          <CardHeader className="pb-4">
            <CardTitle>Account Credentials</CardTitle>
            <CardDescription>
              Use the credentials created during your TECHLURA registration.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {params.reset === "success" && (
              <Alert variant="success">
                <AlertTitle>Password Updated</AlertTitle>
                <AlertDescription>
                  Your password has been reset successfully. Sign in with your
                  new password below.
                </AlertDescription>
              </Alert>
            )}
            {params.verified === "1" && (
              <Alert variant="success">
                <AlertTitle>Email Verified</AlertTitle>
                <AlertDescription>
                  Your email is confirmed. Sign in below to open your Intern
                  Dashboard.
                </AlertDescription>
              </Alert>
            )}
            <LoginForm mode="intern" nextPath={safeNext} />
            <div className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
              TECHLURA Administrator?{" "}
              <Link
                href="/admin/login"
                className="font-semibold text-[#0B2545] hover:underline"
              >
                Sign in at Admin Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AuthShell>
  );
}
