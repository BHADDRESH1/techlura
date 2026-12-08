import React from "react";
import { PublicShell } from "@/components/layout/public-shell";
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
    <PublicShell>
      <section className="py-12 sm:py-16 bg-gradient-to-b from-sky-50/70 to-white">
        <div className="techlura-container max-w-md">
          <SupabaseConfigAlert missingVars={missing} />
          <div className="text-center mb-8">
            <Badge variant="sky">Intern Portal</Badge>
            <h1 className="mt-3 text-3xl font-extrabold text-[#0B2545]">
              Set New Password
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Choose a strong new password for your TECHLURA intern account.
            </p>
          </div>

          <Card className="border-sky-200 shadow-sm">
            <CardHeader>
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
      </section>
    </PublicShell>
  );
}
