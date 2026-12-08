"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Loader2,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { formatDate } from "@/lib/utils";

export interface VerifiedCertificateResult {
  certificate_number: string;
  intern_name_snapshot: string;
  program_title_snapshot: string;
  duration_snapshot: string;
  completion_date: string;
  issued_at: string;
  is_valid: boolean;
  is_demonstration_template: boolean;
}

export function CertificateVerifier({
  initialCertificateNumber = "",
  initialResult = null,
  initialSearched = false,
}: {
  initialCertificateNumber?: string;
  initialResult?: VerifiedCertificateResult | null;
  initialSearched?: boolean;
}) {
  const router = useRouter();
  const [certNumber, setCertNumber] = useState(initialCertificateNumber);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(initialSearched);
  const [result, setResult] = useState<VerifiedCertificateResult | null>(
    initialResult
  );
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = certNumber.trim();
    if (!cleaned) {
      setError("Please enter a Certificate ID to verify.");
      return;
    }
    setError(null);
    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch(
        `/api/verify/${encodeURIComponent(cleaned)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        if (res.status !== 404) {
          setError(data.error || "Unable to verify certificate.");
        }
      } else {
        setResult(data.certificate);
        router.replace(`/verify/${encodeURIComponent(cleaned)}`);
      }
    } catch {
      setError("Network error while verifying certificate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200/90">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#1D4ED8]" />
            Verify Certificate Authenticity
          </CardTitle>
          <CardDescription>
            Enter the unique Certificate ID printed on a TECHLURA internship
            certificate (for example, <span className="font-mono">TL-2026-XXXXXX</span>).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3.5" />
              <Input
                value={certNumber}
                onChange={(e) => setCertNumber(e.target.value)}
                placeholder="Enter Certificate ID (e.g. TL-2026-000001)"
                className="pl-10 h-11 font-mono uppercase tracking-wide"
                aria-label="Certificate ID"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Verify Record
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="animate-fade-up">
          <AlertTitle>Verification Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {searched && !loading && !error && !result && (
        <Alert variant="destructive" className="animate-fade-up">
          <XCircle className="h-4 w-4 inline mr-2" />
          <AlertTitle>Certificate Not Found</AlertTitle>
          <AlertDescription>
            No issued certificate matches ID{" "}
            <strong className="font-mono">{certNumber}</strong>. Please check
            the ID and try again.
          </AlertDescription>
        </Alert>
      )}

      {result && (
        <Card className="overflow-hidden border-sky-200/90 shadow-lg shadow-sky-950/5 animate-fade-up">
          <div className="bg-gradient-to-r from-[#06152E] via-[#0B2545] to-[#13315C] px-6 py-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {result.is_valid ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                  Officially Verified Credential
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 border border-red-400/40 px-3 py-1 text-xs font-bold text-red-200">
                  <XCircle className="h-3.5 w-3.5 text-red-300" />
                  Certificate Revoked / Invalid
                </span>
              )}
              <span className="rounded-lg bg-white/10 border border-white/15 px-3 py-1 font-mono text-xs font-bold text-cyan-200">
                {result.certificate_number}
              </span>
            </div>
            <div className="mt-4 flex items-center gap-2.5">
              <Award className="h-6 w-6 text-cyan-300" />
              <h3 className="text-xl font-extrabold tracking-tight">
                TECHLURA Internship Certificate
              </h3>
            </div>
          </div>

          <CardContent className="p-6 space-y-5 bg-[#F8FBFF]">
            {result.is_demonstration_template && (
              <Alert variant="warning">
                <AlertTriangle className="h-4 w-4 inline mr-2" />
                <AlertTitle>Demonstration Template Record</AlertTitle>
                <AlertDescription className="text-xs mt-1">
                  This record was generated using the demonstration certificate
                  template prior to final official logo/signatory asset upload.
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-slate-200/80 bg-white p-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Intern Name
                </p>
                <p className="mt-1 text-base font-bold text-[#0B2545]">
                  {result.intern_name_snapshot}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Internship Program
                </p>
                <p className="mt-1 text-base font-bold text-[#0B2545]">
                  {result.program_title_snapshot}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Duration
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {result.duration_snapshot}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Completion Date
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {formatDate(result.completion_date)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
