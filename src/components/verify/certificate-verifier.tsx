"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Loader2,
  Search,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
      <Card>
        <CardHeader>
          <CardTitle>Verify Certificate ID</CardTitle>
          <CardDescription>
            Enter the unique Certificate ID printed on a TECHLURA internship
            certificate (for example, TL-2026-XXXXXX).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Input
              value={certNumber}
              onChange={(e) => setCertNumber(e.target.value)}
              placeholder="Enter Certificate ID (e.g. TL-2026-000001)"
              className="font-mono uppercase"
              aria-label="Certificate ID"
            />
            <Button
              type="submit"
              variant="primary"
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
                  Verify Certificate
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Verification Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {searched && !loading && !error && !result && (
        <Alert variant="destructive">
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
        <Card className="border-sky-200 bg-sky-50/40">
          <CardHeader className="border-b border-sky-100 bg-white rounded-t-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {result.is_valid ? (
                <Badge variant="success">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified Certificate Record
                </Badge>
              ) : (
                <Badge variant="destructive">
                  <XCircle className="h-3.5 w-3.5" />
                  Revoked / Invalid
                </Badge>
              )}
              <span className="font-mono text-xs font-bold text-[#0B2545]">
                {result.certificate_number}
              </span>
            </div>
            <CardTitle className="pt-2 flex items-center gap-2">
              <Award className="h-5 w-5 text-sky-600" />
              TECHLURA Internship Certificate
            </CardTitle>
          </CardHeader>

          <CardContent className="p-6 space-y-5">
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

            <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-sky-100 bg-white p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Intern Name
                </p>
                <p className="mt-1 text-base font-bold text-[#0B2545]">
                  {result.intern_name_snapshot}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Internship Program
                </p>
                <p className="mt-1 text-base font-bold text-[#0B2545]">
                  {result.program_title_snapshot}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Duration
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {result.duration_snapshot}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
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
