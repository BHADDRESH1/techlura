import React from "react";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/layout/auth-shell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { SupabaseConfigAlert } from "@/components/ui/supabase-config-alert";
import { getCurrentSession } from "@/lib/auth/session";
import { getSupabaseServiceEnv } from "@/lib/supabase/env";

export const metadata = {
  title: "Forgot Password",
};

export default async function ForgotPasswordPage() {
  const session = await getCurrentSession();
  const { missing } = getSupabaseServiceEnv();
  if (session?.profile?.role === "intern") redirect("/dashboard");
  if (session?.profile?.role === "admin") redirect("/admin/dashboard");

  return (
    <AuthShell
      mode="intern"
      badgeText="Account Recovery"
      headline="Recover access to your intern workspace."
      subheadline="We send a secure one-time recovery link straight to your registered TECHLURA student email."
    >
      <div className="space-y-5">
        <SupabaseConfigAlert missingVars={missing} />
        <div className="space-y-2 text-center lg:text-left">
          <Badge variant="cyan">Intern Portal</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2545]">
            Forgot Password
          </h1>
          <p className="text-sm text-slate-600">
            Enter your registered intern email address to receive a password
            reset link.
          </p>
        </div>

        <Card className="border-slate-200/90">
          <CardHeader className="pb-4">
            <CardTitle>Password Recovery</CardTitle>
            <CardDescription>
              Check your inbox and spam folder after requesting a reset link.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ForgotPasswordForm />
          </CardContent>
        </Card>
      </div>
    </AuthShell>
  );
}
