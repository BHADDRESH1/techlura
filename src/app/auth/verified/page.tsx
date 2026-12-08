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
    <PublicShell>
      <section className="py-12 sm:py-16 bg-gradient-to-b from-sky-50/70 to-white">
        <div className="techlura-container max-w-md">
          <div className="text-center mb-8">
            <Badge variant="sky">Account Verification</Badge>
            <h1 className="mt-3 text-3xl font-extrabold text-[#0B2545]">
              TECHLURA Intern Portal
            </h1>
          </div>

          <Card className="border-sky-200 shadow-sm">
            <CardHeader>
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
      </section>
    </PublicShell>
  );
}
