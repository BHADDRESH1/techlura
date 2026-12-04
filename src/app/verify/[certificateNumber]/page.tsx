import React from "react";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import {
  CertificateVerifier,
  type VerifiedCertificateResult,
} from "@/components/verify/certificate-verifier";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Certificate Verification Result",
};

export default async function VerifyByIdPage({
  params,
}: {
  params: Promise<{ certificateNumber: string }>;
}) {
  const { certificateNumber } = await params;
  const decodedId = decodeURIComponent(certificateNumber);

  let found: VerifiedCertificateResult | null = null;
  const supabase = await createClient();

  if (supabase) {
    const { data } = await supabase.rpc("verify_certificate", {
      cert_num: decodedId,
    });
    if (Array.isArray(data) && data.length > 0) {
      found = data[0] as VerifiedCertificateResult;
    }
  }

  return (
    <PublicShell>
      <section className="border-b border-sky-100 bg-gradient-to-b from-sky-50 to-white py-14">
        <div className="techlura-container max-w-3xl">
          <Badge variant="default">Public Verification</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-4xl">
            TECHLURA Certificate Verification
          </h1>
          <p className="mt-3 text-slate-600">
            Verification status for Certificate ID{" "}
            <span className="font-mono font-semibold text-[#0B2545]">
              {decodedId}
            </span>
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="techlura-container max-w-3xl">
          <CertificateVerifier
            initialCertificateNumber={decodedId}
            initialResult={found}
            initialSearched={true}
          />
        </div>
      </section>
    </PublicShell>
  );
}
