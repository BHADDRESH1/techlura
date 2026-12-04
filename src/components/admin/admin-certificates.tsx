"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, Download, ExternalLink, Loader2 } from "lucide-react";
import type { Certificate, Enrollment, Submission } from "@/lib/types/database";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { formatDate } from "@/lib/utils";

interface AdminCertificatesProps {
  enrollments: Enrollment[];
  submissions: Submission[];
  certificates: Certificate[];
  hasOfficialLogo?: boolean;
  hasAuthorizedSignatory?: boolean;
}

export function AdminCertificates({
  enrollments,
  submissions,
  certificates,
  hasOfficialLogo = false,
  hasAuthorizedSignatory = false,
}: AdminCertificatesProps) {
  const router = useRouter();
  const [completionDates, setCompletionDates] = useState<
    Record<string, string>
  >({});
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [issuingId, setIssuingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const issuedEnrollmentIds = new Set(certificates.map((c) => c.enrollment_id));

  // Eligible enrollments: enrollment approved AND submission approved AND not yet issued
  const eligibleEnrollments = enrollments.filter((enr) => {
    if (enr.status !== "approved") return false;
    if (issuedEnrollmentIds.has(enr.id)) return false;
    return submissions.some(
      (s) => s.enrollment_id === enr.id && s.status === "approved"
    );
  });

  const todayStr = new Date().toISOString().slice(0, 10);

  const handleIssue = async (enrollmentId: string) => {
    setIssuingId(enrollmentId);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollment_id: enrollmentId,
          completion_date: completionDates[enrollmentId] || todayStr,
          is_demonstration_template: isDemoMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          type: "error",
          text: data.error || "Failed to issue certificate.",
        });
      } else {
        setBanner({
          type: "success",
          text: `Certificate ${data.certificate.certificate_number} issued successfully.`,
        });
        router.refresh();
      }
    } catch {
      setBanner({ type: "error", text: "Network error." });
    } finally {
      setIssuingId(null);
    }
  };

  const handleToggleValidity = async (certId: string, nextValid: boolean) => {
    setTogglingId(certId);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/certificates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificate_id: certId,
          is_valid: nextValid,
        }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B2545]">
          Certificate Management
        </h2>
        <p className="text-sm text-slate-600">
          Certificates can only be issued after approving the intern&apos;s task
          submission. Never auto-issued.
        </p>
      </div>

      {banner && (
        <Alert variant={banner.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{banner.text}</AlertDescription>
        </Alert>
      )}

      {/* Template Status Note */}
      <Alert variant="warning">
        <AlertTitle>Certificate Template Mode</AlertTitle>
        <AlertDescription className="mt-2 space-y-2 text-xs">
          <p>
            Until your official logo and authorized signatory assets are
            uploaded in Settings / Company Profile, keep Demonstration Template
            mode checked so generated PDFs are clearly marked as demonstration
            templates.
          </p>
          <div className="flex flex-wrap gap-3 text-[11px] font-medium">
            <span>
              Official Logo:{" "}
              <strong>{hasOfficialLogo ? "Uploaded" : "Not uploaded"}</strong>
            </span>
            <span>&bull;</span>
            <span>
              Authorized Signatory:{" "}
              <strong>
                {hasAuthorizedSignatory ? "Configured" : "Not configured"}
              </strong>
            </span>
          </div>
          <label className="inline-flex items-center gap-2 font-semibold text-[#0B2545] cursor-pointer">
            <input
              type="checkbox"
              checked={isDemoMode}
              onChange={(e) => setIsDemoMode(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            Mark newly issued certificates as Demonstration Template
          </label>
        </AlertDescription>
      </Alert>

      {/* Eligible for Issuance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Ready for Certificate Issuance ({eligibleEnrollments.length})
          </CardTitle>
          <CardDescription>
            Approved enrollments with an approved task submission
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {eligibleEnrollments.length === 0 ? (
            <p className="text-sm text-slate-500">
              No pending certificates to issue right now.
            </p>
          ) : (
            eligibleEnrollments.map((enr) => (
              <div
                key={enr.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-sky-100 bg-sky-50/40 p-4"
              >
                <div>
                  <p className="font-bold text-[#0B2545]">
                    {enr.intern?.full_name || "Intern"}
                  </p>
                  <p className="text-xs text-slate-600">
                    {enr.intern?.email} &bull; {enr.program?.title} (
                    {enr.duration_snapshot})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-xs">Completion Date</Label>
                    <Input
                      type="date"
                      className="w-40"
                      value={completionDates[enr.id] || todayStr}
                      onChange={(e) =>
                        setCompletionDates((prev) => ({
                          ...prev,
                          [enr.id]: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={issuingId === enr.id}
                    onClick={() => handleIssue(enr.id)}
                  >
                    {issuingId === enr.id ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Issuing...
                      </>
                    ) : (
                      <>
                        <Award className="h-3.5 w-3.5" />
                        Issue Certificate
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Issued Certificates */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Issued Certificates ({certificates.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {certificates.length === 0 ? (
            <p className="text-sm text-slate-500">
              No certificates have been issued yet.
            </p>
          ) : (
            certificates.map((cert) => (
              <div
                key={cert.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-sky-100 p-4 text-sm"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-[#0B2545]">
                      {cert.certificate_number}
                    </span>
                    <Badge variant={cert.is_valid ? "success" : "destructive"}>
                      {cert.is_valid ? "Valid" : "Revoked"}
                    </Badge>
                    {cert.is_demonstration_template && (
                      <Badge variant="warning">Demonstration Template</Badge>
                    )}
                  </div>
                  <p className="text-slate-700 font-medium">
                    {cert.intern_name_snapshot} &mdash;{" "}
                    {cert.program_title_snapshot} ({cert.duration_snapshot})
                  </p>
                  <p className="text-xs text-slate-500">
                    Completion Date: {formatDate(cert.completion_date)} &bull;
                    Issued: {formatDate(cert.issued_at)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={`/api/intern/certificates/${cert.id}/download`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link
                      href={`/verify/${encodeURIComponent(cert.certificate_number)}`}
                      target="_blank"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Verify Page
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant={cert.is_valid ? "destructive" : "primary"}
                    disabled={togglingId === cert.id}
                    onClick={() =>
                      handleToggleValidity(cert.id, !cert.is_valid)
                    }
                  >
                    {cert.is_valid ? "Revoke" : "Restore"}
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
