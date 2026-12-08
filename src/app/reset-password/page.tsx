import React from "react";
import { AuthShell } from "@/components/layout/auth-shell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { SupabaseConfigAlert } from "@/components/ui/supabase-config-alert";
import { getCurrentSession } from "@/lib/auth/session";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export const metadata = {
  title: "Reset Password",
};

export default async function ResetPasswordPage() {
  const session = await getCurrentSession();
  const { missing } = getSupabasePublicEnv();

  return (
    <AuthShell
      mode="intern"
      badgeText="Password Reset"
      headline="Secure your TECHLURA intern account."
      subheadline="Choose a strong new password to protect your enrollments, task submissions, and verified certificates."
    >
      <div className="space-y-5">
        <SupabaseConfigAlert missingVars={missing} />
        <div className="space-y-2 text-center lg:text-left">
          <Badge variant="cyan">Intern Portal</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2545]">
            Set New Password
          </h1>
          <p className="text-sm text-slate-600">
            Choose a strong new password for your TECHLURA intern account.
          </p>
        </div>

        <Card className="border-slate-200/90">
          <CardHeader className="pb-4">
            <CardTitle>Update Password</CardTitle>
            <CardDescription>
              Use at least 8 characters including letters and numbers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResetPasswordForm hasServerSession={Boolean(session?.userId)} />
          </CardContent>
        </Card>
      </div>
    </AuthShell>
  );
}
