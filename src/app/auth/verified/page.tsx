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
import { AuthVerifiedCard } from "@/components/auth/auth-verified-card";

export const metadata = {
  title: "Email Verification",
};

export default async function AuthVerifiedPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    type?: string;
    message?: string;
    reason?: string;
  }>;
}) {
  const params = await searchParams;
  const initialStatus =
    params.status === "success"
      ? "success"
      : params.status === "checking"
        ? "checking"
        : params.status === "error"
          ? "error"
          : "success";

  return (
    <AuthShell
      mode="intern"
      badgeText="Account Verification"
      headline="Email confirmation & portal verification."
      subheadline="We validate your verification token securely via Supabase before unlocking your intern account."
    >
      <div className="space-y-5">
        <div className="space-y-2 text-center lg:text-left">
          <Badge variant="cyan">Account Verification</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2545]">
            TECHLURA Intern Portal
          </h1>
        </div>

        <Card className="border-slate-200/90">
          <CardHeader className="pb-4">
            <CardTitle>Account Confirmation</CardTitle>
            <CardDescription>
              Verification status for your intern authentication link.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AuthVerifiedCard
              initialStatus={initialStatus}
              initialType={params.type ?? null}
              initialMessage={params.message ?? null}
              initialReason={params.reason ?? null}
            />
          </CardContent>
        </Card>
      </div>
    </AuthShell>
  );
}
