import React from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { CertificateVerifier } from "@/components/verify/certificate-verifier";
import { SupabaseConfigAlert } from "@/components/ui/supabase-config-alert";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export const metadata = {
  title: "Verify Certificate",
};

export default function VerifyPage() {
  const { missing } = getSupabasePublicEnv();

  return (
    <PublicShell>
      <section className="border-b border-sky-100 bg-gradient-to-b from-sky-50 to-white py-14">
        <div className="techlura-container max-w-3xl">
          <Badge variant="default">Public Verification</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-4xl">
            TECHLURA Certificate Verification
          </h1>
          <p className="mt-3 text-slate-600">
            Authenticate an internship certificate issued by TECHLURA using its
            unique Certificate ID.
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="techlura-container max-w-3xl">
          <SupabaseConfigAlert missingVars={missing} />
          <CertificateVerifier />
        </div>
      </section>
    </PublicShell>
  );
}
