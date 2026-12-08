"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  Loader2,
  Search,
  Upload,
} from "lucide-react";
import type { Certificate, Enrollment, Submission } from "@/lib/types/database";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/utils";

interface AdminCertificatesProps {
  enrollments: Enrollment[];
  submissions: Submission[];
  certificates: Certificate[];
  hasOfficialLogo?: boolean;
  hasAuthorizedSignatory?: boolean;
  certificateTemplatePath?: string | null;
  certificateTemplateUrl?: string | null;
}

export function AdminCertificates({
  enrollments,
  submissions,
  certificates,
  hasOfficialLogo = false,
  hasAuthorizedSignatory = false,
  certificateTemplatePath = null,
  certificateTemplateUrl = null,
}: AdminCertificatesProps) {
  const router = useRouter();
  const todayStr = new Date().toISOString().slice(0, 10);

  const [startDates, setStartDates] = useState<Record<string, string>>({});
  const [completionDates, setCompletionDates] = useState<
    Record<string, string>
  >({});
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [issuingId, setIssuingId] = useState<string | null>(null);
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [uploadingTemplate, setUploadingTemplate] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [certQuery, setCertQuery] = useState("");
  const [previewModal, setPreviewModal] = useState<{
    title: string;
    pdfUrl: string;
  } | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (previewModal?.pdfUrl) {
        URL.revokeObjectURL(previewModal.pdfUrl);
      }
    };
  }, [previewModal]);

  const issuedEnrollmentIds = new Set(certificates.map((c) => c.enrollment_id));

  const filteredCertificates = useMemo(() => {
    const q = certQuery.trim().toLowerCase();
    if (!q) return certificates;
    return certificates.filter(
      (c) =>
        c.certificate_number.toLowerCase().includes(q) ||
        c.intern_name_snapshot.toLowerCase().includes(q) ||
        c.program_title_snapshot.toLowerCase().includes(q)
    );
  }, [certificates, certQuery]);

  // Eligible enrollments: enrollment approved AND submission approved AND not yet issued
  const eligibleEnrollments = enrollments.filter((enr) => {
    if (enr.status !== "approved") return false;
    if (issuedEnrollmentIds.has(enr.id)) return false;
    return submissions.some(
      (s) => s.enrollment_id === enr.id && s.status === "approved"
    );
  });

  const getDefaultStartDate = (enr: Enrollment) =>
    startDates[enr.id] ||
    enr.verified_at?.slice(0, 10) ||
    enr.created_at?.slice(0, 10) ||
    todayStr;

  const closePreviewModal = () => {
    if (previewModal?.pdfUrl) {
      URL.revokeObjectURL(previewModal.pdfUrl);
    }
    setPreviewModal(null);
  };

  const handleTemplateUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingTemplate(true);
    setBanner(null);

    try {
      const fd = new FormData();
      fd.append("field", "certificate_template_path");
      fd.append("file", file);

      const res = await fetch("/api/admin/assets", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          type: "error",
          text: data.error || "Failed to upload certificate template.",
        });
      } else {
        setBanner({
          type: "success",
          text: "Official certificate template updated and activated.",
        });
        router.refresh();
      }
    } catch {
      setBanner({
        type: "error",
        text: "Network error while uploading certificate template.",
      });
    } finally {
      setUploadingTemplate(false);
    }
  };

  const handlePreview = async (
    payload: {
      enrollment_id?: string;
      sample?: boolean;
      start_date?: string;
      completion_date?: string;
    },
    title: string,
    key: string
  ) => {
    setPreviewingId(key);
    setBanner(null);

    try {
      const res = await fetch("/api/admin/certificates/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          is_demonstration_template: isDemoMode,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setBanner({
          type: "error",
          text: err.error || "Unable to generate certificate preview.",
        });
        return;
      }

      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      if (previewModal?.pdfUrl) {
        URL.revokeObjectURL(previewModal.pdfUrl);
      }
      setPreviewModal({ title, pdfUrl: blobUrl });
    } catch {
      setBanner({
        type: "error",
        text: "Network error while generating preview.",
      });
    } finally {
      setPreviewingId(null);
    }
  };

  const handleIssue = async (enr: Enrollment) => {
    setIssuingId(enr.id);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollment_id: enr.id,
          start_date: getDefaultStartDate(enr),
          completion_date: completionDates[enr.id] || todayStr,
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
          text: `Certificate ${data.certificate.certificate_number} issued and stored securely.`,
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

  const isPdfTemplate =
    certificateTemplatePath?.toLowerCase().endsWith(".pdf") ??
    certificateTemplateUrl?.toLowerCase().includes(".pdf") ??
    true;
  const isImageTemplate = Boolean(
    certificateTemplateUrl &&
      /\.(png|jpe?g|webp)(\?.*)?$/i.test(
        certificateTemplatePath || certificateTemplateUrl
      )
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B2545]">
          Certificate Management
        </h2>
        <p className="text-sm text-slate-600">
          Certificates use your official uploaded TECHLURA template and can
          only be issued manually after approving an intern&apos;s task
          submission.
        </p>
      </div>

      {banner && (
        <Alert variant={banner.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{banner.text}</AlertDescription>
        </Alert>
      )}

      {/* Uploaded Official Certificate Template & Admin Replacement */}
      <Card className="border-sky-200">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-sky-700" />
                Official Certificate Template
              </CardTitle>
              <CardDescription>
                Active landscape A4 template preserved for all generated PDFs.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              {certificateTemplateUrl && (
                <Button asChild size="sm" variant="outline">
                  <a
                    href={certificateTemplateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Template
                  </a>
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                disabled={previewingId === "sample"}
                onClick={() =>
                  handlePreview(
                    {
                      sample: true,
                      completion_date: todayStr,
                    },
                    "Sample Certificate Preview (Non-Production)",
                    "sample"
                  )
                }
              >
                {previewingId === "sample" ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Rendering...
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Preview With Sample Data
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 rounded-xl border border-sky-100 bg-sky-50/30 overflow-hidden">
            {certificateTemplateUrl ? (
              isImageTemplate ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={certificateTemplateUrl}
                  alt="Official TECHLURA Certificate Template"
                  className="w-full h-auto object-contain bg-white"
                />
              ) : isPdfTemplate ? (
                <iframe
                  src={`${certificateTemplateUrl}#toolbar=0&navpanes=0`}
                  title="Official TECHLURA Certificate Template Preview"
                  className="w-full h-64 sm:h-72 bg-white"
                />
              ) : null
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">
                No certificate template uploaded yet.
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-3 rounded-xl border border-sky-100 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
              Template Status &amp; Replacement (Admin Only)
            </p>
            <div className="text-xs text-slate-600 space-y-1">
              <p>
                Active Source:{" "}
                <strong className="text-[#0B2545]">
                  {certificateTemplatePath?.startsWith("/")
                    ? "Bundled Official Template"
                    : certificateTemplatePath
                      ? "Custom Uploaded Template"
                      : "Default Fallback"}
                </strong>
              </p>
              <p>
                Populated Fields: Intern Name, Program Title, Duration, Start
                Date, Completion Date, Certificate ID, Issue Date, and live
                Verification QR Code.
              </p>
            </div>

            <div className="pt-2 space-y-2">
              <Label
                htmlFor="certificate-template-upload"
                className="text-xs font-semibold text-[#0B2545]"
              >
                Upload / Replace Certificate Template (PDF, PNG, JPG)
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="certificate-template-upload"
                  type="file"
                  accept=".pdf,image/*"
                  disabled={uploadingTemplate}
                  onChange={(e) =>
                    handleTemplateUpload(e.target.files?.[0] || null)
                  }
                />
                {uploadingTemplate && (
                  <Loader2 className="h-4 w-4 animate-spin text-sky-600 shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Upload className="h-3 w-3 shrink-0" />
                Stored in <code>public-assets</code> via admin API only.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Template Status Note */}
      <Alert variant="warning">
        <AlertTitle>Certificate Template Mode</AlertTitle>
        <AlertDescription className="mt-2 space-y-2 text-xs">
          <p>
            Until your official logo and authorized signatory assets are
            configured in Settings / Company Profile, keep Demonstration
            Template mode checked so generated PDFs are clearly marked as
            demonstration templates.
          </p>
          <div className="flex flex-wrap gap-3 text-[11px] font-medium">
            <span>
              Official Logo:{" "}
              <strong>{hasOfficialLogo ? "Configured" : "Not uploaded"}</strong>
            </span>
            <span>&bull;</span>
            <span>
              Official Template:{" "}
              <strong>
                {certificateTemplateUrl ? "Loaded" : "Not configured"}
              </strong>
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
            Approved enrollments with an approved task submission. Preview the
            generated certificate PDF before issuing.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {eligibleEnrollments.length === 0 ? (
            <p className="text-sm text-slate-500">
              No pending certificates to issue right now.
            </p>
          ) : (
            eligibleEnrollments.map((enr) => {
              const startVal = getDefaultStartDate(enr);
              const compVal = completionDates[enr.id] || todayStr;
              const internLabel = enr.intern?.full_name || "Intern";

              return (
                <div
                  key={enr.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-xl border border-sky-100 bg-sky-50/40 p-4"
                >
                  <div>
                    <p className="font-bold text-[#0B2545]">{internLabel}</p>
                    <p className="text-xs text-slate-600">
                      {enr.intern?.email} &bull; {enr.program?.title} (
                      {enr.duration_snapshot})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <Label className="text-xs">Start</Label>
                      <Input
                        type="date"
                        className="w-36"
                        value={startVal}
                        onChange={(e) =>
                          setStartDates((prev) => ({
                            ...prev,
                            [enr.id]: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Label className="text-xs">Completion</Label>
                      <Input
                        type="date"
                        className="w-36"
                        value={compVal}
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
                      variant="outline"
                      disabled={previewingId === enr.id}
                      onClick={() =>
                        handlePreview(
                          {
                            enrollment_id: enr.id,
                            start_date: startVal,
                            completion_date: compVal,
                          },
                          `Certificate Preview — ${internLabel}`,
                          enr.id
                        )
                      }
                    >
                      {previewingId === enr.id ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Preview
                        </>
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="primary"
                      disabled={issuingId === enr.id}
                      onClick={() => handleIssue(enr)}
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
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Issued Certificates History */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-base">
            Issued Certificates ({certificates.length})
          </CardTitle>
          {certificates.length > 0 && (
            <div className="relative sm:w-72">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <Input
                value={certQuery}
                onChange={(e) => setCertQuery(e.target.value)}
                placeholder="Search ID, intern, program..."
                className="pl-10"
              />
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredCertificates.length === 0 ? (
            <p className="text-sm text-slate-500">
              {certificates.length === 0
                ? "No certificates have been issued yet."
                : "No issued certificates match your search."}
            </p>
          ) : (
            filteredCertificates.map((cert) => (
              <div
                key={cert.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F8FBFF]/60 p-4 text-sm"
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
                      Download PDF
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

      {/* Pre-Issue / Sample PDF Preview Modal */}
      <Dialog
        open={Boolean(previewModal)}
        onOpenChange={(open) => {
          if (!open) closePreviewModal();
        }}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{previewModal?.title || "Certificate Preview"}</DialogTitle>
            <DialogDescription>
              Preview rendered directly on the official TECHLURA certificate
              template. No certificate record has been created yet.
            </DialogDescription>
          </DialogHeader>

          {previewModal && (
            <div className="space-y-4">
              <div className="rounded-xl border border-sky-200 overflow-hidden bg-slate-100">
                <iframe
                  src={previewModal.pdfUrl}
                  title="Certificate PDF Preview"
                  className="w-full h-[65vh]"
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button asChild variant="outline">
                  <a
                    href={previewModal.pdfUrl}
                    download="techlura-certificate-preview.pdf"
                  >
                    <Download className="h-4 w-4" />
                    Download Preview PDF
                  </a>
                </Button>
                <Button variant="primary" onClick={closePreviewModal}>
                  Close Preview
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
