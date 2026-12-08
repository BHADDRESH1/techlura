import React from "react";
import { redirect } from "next/navigation";
import { PublicShell } from "@/components/layout/public-shell";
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
    <PublicShell>
      <section className="py-12 sm:py-16 bg-gradient-to-b from-sky-50/70 to-white">
        <div className="techlura-container max-w-md">
          <SupabaseConfigAlert missingVars={missing} />
          <div className="text-center mb-8">
            <Badge variant="sky">Intern Portal</Badge>
            <h1 className="mt-3 text-3xl font-extrabold text-[#0B2545]">
              Forgot Password
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Enter your registered intern email address to receive a secure
              password reset link.
            </p>
          </div>

          <Card className="border-sky-200 shadow-sm">
            <CardHeader>
              <CardTitle>Password Recovery</CardTitle>
              <CardDescription>
                We&apos;ll email you a secure link to choose a new password.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ForgotPasswordForm />
            </CardContent>
          </Card>
        </div>
      </section>
    </PublicShell>
  );
}
