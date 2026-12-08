import React from "react";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/layout/auth-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InternRegisterForm } from "@/components/auth/intern-register-form";
import { SupabaseConfigAlert } from "@/components/ui/supabase-config-alert";
import { getCurrentSession } from "@/lib/auth/session";
import { getSupabaseServiceEnv } from "@/lib/supabase/env";

export const metadata = {
  title: "Intern Registration",
};

export default async function RegisterPage() {
  const session = await getCurrentSession();
  const { missing } = getSupabaseServiceEnv();
  if (session?.profile?.role === "intern") redirect("/dashboard");
  if (session?.profile?.role === "admin") redirect("/admin/dashboard");

  return (
    <AuthShell
      mode="intern"
      badgeText="New Intern Onboarding"
      headline="Launch your hands-on tech internship with TECHLURA."
      subheadline="Create your student profile once to enroll across internship domains, track manual payment verification, and build portfolio-ready work."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <SupabaseConfigAlert missingVars={missing} />
        <div className="space-y-2 text-center lg:text-left">
          <Badge variant="cyan">Student Intern Registration</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2545]">
            Create Intern Account
          </h1>
          <p className="text-sm text-slate-600">
            Provide accurate academic details for enrollment tracking and
            certificate issuance.
          </p>
        </div>

        <Card className="border-slate-200/90">
          <CardHeader className="pb-4">
            <CardTitle>Academic &amp; Account Details</CardTitle>
            <CardDescription>
              All fields are required to create your verified intern profile.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InternRegisterForm />
          </CardContent>
        </Card>
      </div>
    </AuthShell>
  );
}
