import React from "react";
import { redirect } from "next/navigation";
import { PublicShell } from "@/components/layout/public-shell";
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
    <PublicShell>
      <section className="py-12 sm:py-16 bg-gradient-to-b from-sky-50/70 to-white">
        <div className="techlura-container max-w-2xl">
          <SupabaseConfigAlert missingVars={missing} />
          <div className="text-center mb-8">
            <Badge variant="sky">Techlura Learning &amp; Development</Badge>
            <h1 className="mt-3 text-3xl font-extrabold text-[#0B2545]">
              Intern Registration
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Create your student intern account to enroll in programs, download
              project briefs, submit work, and receive verified certificates.
            </p>
          </div>

          <Card className="border-sky-200 shadow-sm">
            <CardHeader>
              <CardTitle>Student Academic &amp; Account Details</CardTitle>
              <CardDescription>
                All fields are required for internship records and certificate
                issuance.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InternRegisterForm />
            </CardContent>
          </Card>
        </div>
      </section>
    </PublicShell>
  );
}
