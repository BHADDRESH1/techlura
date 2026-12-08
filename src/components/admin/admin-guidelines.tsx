"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Sparkles,
  Upload,
} from "lucide-react";
import type { InternshipProgram, ProgramGuideline } from "@/lib/types/database";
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
import { Select } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { formatDate } from "@/lib/utils";

const DEFAULT_TEMPLATE_HTML = `<h2>1. Program Objectives</h2><p>Complete the assigned project deliverables cleanly, write maintainable code, and document your architecture and setup steps.</p><h2>2. Development &amp; Submission Checklist</h2><ul><li>Follow modular folder structure and clean naming conventions.</li><li>Include a clear README explaining features, tech stack, and screenshots.</li><li>Push your source code cleanly to your GitHub repository (if applicable) and submit the link in your portal.</li><li>Share your completed milestone on LinkedIn and mention TECHLURA.</li></ul><h2>3. Evaluation Criteria</h2><ol><li>Functionality and problem-solving quality</li><li>Code cleanliness and responsive UI/UX</li><li>Documentation and timely submission</li></ol>`;

export function AdminGuidelines({
  programs,
  guidelines,
}: {
  programs: InternshipProgram[];
  guidelines: ProgramGuideline[];
}) {
  const router = useRouter();
  const [selectedProgramId, setSelectedProgramId] = useState<string>(
    programs[0]?.id || ""
  );

  const currentGuideline = guidelines.find(
    (g) => g.program_id === selectedProgramId
  );
  const selectedProgram = programs.find((p) => p.id === selectedProgramId);

  const [title, setTitle] = useState<string>(
    currentGuideline?.title ||
      (selectedProgram
        ? `${selectedProgram.title} – Internship Guidelines`
        : "Internship Program Guidelines")
  );
  const [contentHtml, setContentHtml] = useState<string>(
    currentGuideline?.content_html || DEFAULT_TEMPLATE_HTML
  );
  const [isPublished, setIsPublished] = useState<boolean>(
    currentGuideline?.is_published ?? false
  );
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const [savingMode, setSavingMode] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);
  const [previewModal, setPreviewModal] = useState<{
    title: string;
    pdfUrl: string;
  } | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSelectProgram = (programId: string) => {
    setSelectedProgramId(programId);
    setBanner(null);
    setPdfFile(null);
    setFileInputKey((k) => k + 1);

    const existing = guidelines.find((g) => g.program_id === programId);
    const prog = programs.find((p) => p.id === programId);

    setTitle(
      existing?.title ||
        (prog ? `${prog.title} – Internship Guidelines` : "Internship Guidelines")
    );
    setContentHtml(existing?.content_html || DEFAULT_TEMPLATE_HTML);
    setIsPublished(existing?.is_published ?? false);
  };

  useEffect(() => {
    return () => {
      if (previewModal?.pdfUrl) {
        URL.revokeObjectURL(previewModal.pdfUrl);
      }
    };
  }, [previewModal]);

  const closePreview = () => {
    if (previewModal?.pdfUrl) URL.revokeObjectURL(previewModal.pdfUrl);
    setPreviewModal(null);
  };

  const handlePreviewPdf = async () => {
    if (!selectedProgramId) return;
    setSavingMode("preview");
    setBanner(null);

    try {
      const res = await fetch("/api/admin/guidelines/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          program_id: selectedProgramId,
          title,
          content_html: contentHtml,
          version: currentGuideline ? currentGuideline.version + 1 : 1,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setBanner({
          type: "error",
          text: err.error || "Unable to generate preview PDF.",
        });
        return;
      }
      const blob = await res.blob();
      const pdfUrl = URL.createObjectURL(blob);
      setPreviewModal({
        title: `${selectedProgram?.title || "Program"} — Guidelines Preview`,
        pdfUrl,
      });
    } catch {
      setBanner({
        type: "error",
        text: "Network error while generating guidelines preview.",
      });
    } finally {
      setSavingMode(null);
    }
  };

  const handleSave = async (mode: "generate_pdf" | "upload_pdf") => {
    if (!selectedProgramId) return;
    if (mode === "upload_pdf" && !pdfFile) {
      setBanner({
        type: "error",
        text: "Please select a PDF file to upload.",
      });
      return;
    }

    setSavingMode(mode);
    setBanner(null);

    try {
      const fd = new FormData();
      fd.append(
        "payload",
        JSON.stringify({
          program_id: selectedProgramId,
          title,
          content_html: contentHtml,
          is_published: isPublished,
        })
      );
      fd.append("mode", mode);
      if (mode === "upload_pdf" && pdfFile) {
        fd.append("pdf", pdfFile);
      }

      const res = await fetch("/api/admin/guidelines", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          type: "error",
          text: data.error || "Failed to save guidelines.",
        });
      } else {
        setBanner({
          type: "success",
          text:
            mode === "generate_pdf"
              ? `Guidelines PDF v${data.guideline.version} generated and saved securely.`
              : `Uploaded Guidelines PDF v${data.guideline.version} saved successfully.`,
        });
        setPdfFile(null);
        setFileInputKey((k) => k + 1);
        router.refresh();
      }
    } catch {
      setBanner({ type: "error", text: "Network error while saving guidelines." });
    } finally {
      setSavingMode(null);
    }
  };

  const handleTogglePublish = async (nextPublish: boolean) => {
    if (!selectedProgramId) return;
    setToggling(true);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/guidelines", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          program_id: selectedProgramId,
          is_published: nextPublish,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          type: "error",
          text: data.error || "Failed to update publish status.",
        });
      } else {
        setIsPublished(nextPublish);
        setBanner({
          type: "success",
          text: `Guidelines ${nextPublish ? "published to approved interns" : "unpublished"}.`,
        });
        router.refresh();
      }
    } catch {
      setBanner({ type: "error", text: "Network error." });
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2545]">
            Internship Guidelines Management
          </h2>
          <p className="text-sm text-slate-600">
            Create rich-text guidelines or upload a dedicated PDF per internship
            program without overwriting Project Task PDFs.
          </p>
        </div>
      </div>

      {banner && (
        <Alert variant={banner.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{banner.text}</AlertDescription>
        </Alert>
      )}

      {/* Program Overview Matrix */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {programs.map((prog) => {
          const g = guidelines.find((item) => item.program_id === prog.id);
          const isSelected = prog.id === selectedProgramId;
          return (
            <button
              key={prog.id}
              type="button"
              onClick={() => handleSelectProgram(prog.id)}
              className={`text-left rounded-xl border p-4 transition-all cursor-pointer ${
                isSelected
                  ? "border-sky-600 bg-sky-50 ring-1 ring-sky-500"
                  : "border-sky-100 bg-white hover:border-sky-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-[#0B2545] truncate">
                  {prog.title}
                </span>
                {g ? (
                  <Badge variant={g.is_published ? "success" : "warning"}>
                    {g.is_published ? `Published v${g.version}` : `Draft v${g.version}`}
                  </Badge>
                ) : (
                  <Badge variant="default">Not Created</Badge>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {g?.pdf_path
                  ? `Updated ${formatDate(g.updated_at)}`
                  : "No Guidelines PDF stored yet"}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Program Editor */}
      {selectedProgram && (
        <Card className="border-sky-200">
          <CardHeader className="border-b border-sky-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-sky-700" />
                    {selectedProgram.title}
                  </CardTitle>
                  {currentGuideline && (
                    <Badge variant="sky">Version v{currentGuideline.version}</Badge>
                  )}
                </div>
                <CardDescription>
                  Edit guideline content to generate a PDF, or upload an
                  existing PDF file directly.
                </CardDescription>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={selectedProgramId}
                  onChange={(e) => handleSelectProgram(e.target.value)}
                  className="w-56"
                >
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            <div className="grid gap-4 md:grid-cols-12 items-end">
              <div className="md:col-span-8 space-y-1.5">
                <Label htmlFor="guideline-title">Guideline Document Title</Label>
                <Input
                  id="guideline-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="md:col-span-4 flex items-center justify-between rounded-xl border border-sky-100 bg-sky-50/50 px-3.5 py-2.5">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#0B2545] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  Publish immediately on save
                </label>
              </div>
            </div>

            {/* Option A: Rich-Text Editor & Generate PDF */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Label>Guideline Content (Rich-Text Editor)</Label>
                <span className="text-[11px] text-slate-500">
                  Generates branded A4 TECHLURA Guidelines PDF
                </span>
              </div>
              <RichTextEditor value={contentHtml} onChange={setContentHtml} />

              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  disabled={savingMode !== null}
                  onClick={handlePreviewPdf}
                >
                  {savingMode === "preview" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating Preview...
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" />
                      Preview Generated PDF
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="primary"
                  disabled={savingMode !== null}
                  onClick={() => handleSave("generate_pdf")}
                >
                  {savingMode === "generate_pdf" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating &amp; Saving...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate &amp; Save PDF (v
                      {currentGuideline ? currentGuideline.version + 1 : 1})
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Option B: Upload Existing PDF */}
            <div className="rounded-xl border border-sky-200 bg-sky-50/30 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-[#0B2545]">
                    Or Upload an Existing Guidelines PDF
                  </h4>
                  <p className="text-xs text-slate-600">
                    Replaces only this program&apos;s Guidelines PDF in private
                    storage. Task PDFs stay untouched.
                  </p>
                </div>
                {currentGuideline?.pdf_path && (
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={`/api/intern/guidelines/${selectedProgramId}/download`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Active PDF (v{currentGuideline.version})
                    </a>
                  </Button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <Input
                  key={fileInputKey}
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                  className="bg-white"
                />
                <Button
                  type="button"
                  variant="secondary"
                  disabled={savingMode !== null || !pdfFile}
                  onClick={() => handleSave("upload_pdf")}
                >
                  {savingMode === "upload_pdf" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Upload PDF
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Publish / Unpublish Controls */}
            {currentGuideline && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sky-100">
                <div className="text-xs text-slate-600 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-sky-700" />
                  <span>
                    Status:{" "}
                    <strong>
                      {currentGuideline.is_published
                        ? "Published to Approved Interns"
                        : "Draft (Hidden from Interns)"}
                    </strong>{" "}
                    &bull; Version {currentGuideline.version}
                  </span>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant={
                    currentGuideline.is_published ? "outline" : "primary"
                  }
                  disabled={toggling}
                  onClick={() =>
                    handleTogglePublish(!currentGuideline.is_published)
                  }
                >
                  {toggling ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : currentGuideline.is_published ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {currentGuideline.is_published
                    ? "Unpublish Guidelines"
                    : "Publish Guidelines"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Preview Modal */}
      <Dialog open={Boolean(previewModal)} onOpenChange={(o) => !o && closePreview()}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{previewModal?.title || "Guidelines Preview"}</DialogTitle>
            <DialogDescription>
              PDF preview rendered from your rich-text editor before saving or
              publishing.
            </DialogDescription>
          </DialogHeader>
          {previewModal && (
            <div className="space-y-4">
              <div className="rounded-xl border border-sky-200 overflow-hidden bg-slate-100">
                <iframe
                  src={previewModal.pdfUrl}
                  title="Guidelines PDF Preview"
                  className="w-full h-[65vh]"
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button asChild variant="outline">
                  <a
                    href={previewModal.pdfUrl}
                    download="techlura-guidelines-preview.pdf"
                  >
                    <Download className="h-4 w-4" />
                    Download Preview
                  </a>
                </Button>
                <Button variant="primary" onClick={closePreview}>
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
