"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, Upload } from "lucide-react";
import type { CompanySettings } from "@/lib/types/database";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface AdminCompanyAssetsProps {
  settings: CompanySettings;
  publicBaseUrl: string;
}

const singleAssets: {
  field: keyof CompanySettings;
  label: string;
  desc: string;
  accept: string;
}[] = [
  {
    field: "company_logo_path",
    label: "Official Company Logo",
    desc: "Displayed in website navigation, footer, and issued certificates (PNG/JPG/WEBP/SVG).",
    accept: "image/*",
  },
  {
    field: "upi_qr_path",
    label: "Official UPI QR Code",
    desc: "Displayed to interns after selecting an internship program & duration.",
    accept: "image/*",
  },
  {
    field: "udyam_certificate_path",
    label: "Udyam / MSME Registration Certificate",
    desc: "Official registration document shown on the About page (PDF or image).",
    accept: ".pdf,image/*",
  },
  {
    field: "company_profile_pdf_path",
    label: "Company Profile PDF",
    desc: "Downloadable company brochure shown on Home and About pages.",
    accept: ".pdf",
  },
  {
    field: "founder_photo_path",
    label: "Founder Photograph (Kaku Krishna Priya)",
    desc: "Displayed in the Leadership section on Home and Our Team pages.",
    accept: "image/*",
  },
  {
    field: "certificate_template_path",
    label: "Reference Certificate Template Asset",
    desc: "Optional reference template uploaded for archive.",
    accept: ".pdf,image/*",
  },
];

export function AdminCompanyAssets({
  settings,
  publicBaseUrl,
}: AdminCompanyAssetsProps) {
  const router = useRouter();
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const resolveUrl = (path: string | null | undefined) => {
    if (!path) return null;
    if (
      path.startsWith("http://") ||
      path.startsWith("https://") ||
      (path.startsWith("/") && !path.startsWith("//"))
    ) {
      return path;
    }
    if (!publicBaseUrl) return null;
    return `${publicBaseUrl}/storage/v1/object/public/public-assets/${path.replace(/^public-assets\//, "").replace(/^\/+/, "")}`;
  };

  const handleUpload = async (field: string, file: File | null) => {
    if (!file) return;
    setUploadingField(field);
    setBanner(null);

    try {
      const fd = new FormData();
      fd.append("field", field);
      fd.append("file", file);

      const res = await fetch("/api/admin/assets", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "error", text: data.error || "Upload failed." });
      } else {
        setBanner({
          type: "success",
          text: "Asset uploaded and published successfully.",
        });
        router.refresh();
      }
    } catch {
      setBanner({ type: "error", text: "Network error during upload." });
    } finally {
      setUploadingField(null);
    }
  };

  const handleRemove = async (field: string, path?: string) => {
    setUploadingField(field);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/assets", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field, path }),
      });
      if (res.ok) {
        setBanner({ type: "success", text: "Asset removed." });
        router.refresh();
      }
    } finally {
      setUploadingField(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B2545]">
          Company Profile &amp; Asset Management
        </h2>
        <p className="text-sm text-slate-600">
          Upload and replace official TECHLURA assets. Public pages display only
          actual files uploaded here (or clean placeholders until uploaded).
        </p>
      </div>

      {banner && (
        <Alert variant={banner.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{banner.text}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {singleAssets.map((item) => {
          const currentPath = settings[item.field] as string | null;
          const url = resolveUrl(currentPath);
          const isBundledDefault = Boolean(currentPath?.startsWith("/"));
          const isImage =
            url &&
            /\.(png|jpe?g|webp|svg)(\?.*)?$/i.test(currentPath || "");

          return (
            <Card key={item.field}>
              <CardHeader>
                <CardTitle className="text-base">{item.label}</CardTitle>
                <CardDescription>{item.desc}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {url ? (
                  <div className="rounded-lg border border-sky-100 bg-sky-50/40 p-3 space-y-2">
                    {isImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={url}
                        alt={item.label}
                        className="h-28 w-auto rounded object-contain bg-white border border-sky-100 p-1"
                      />
                    ) : (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-sky-700 underline"
                      >
                        View Uploaded File
                      </a>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      {isBundledDefault ? (
                        <span className="text-[11px] font-medium text-sky-700">
                          Built-in official asset active (upload above to
                          replace in Supabase Storage).
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="destructive"
                          className="ml-auto"
                          disabled={uploadingField === item.field}
                          onClick={() => handleRemove(item.field)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 rounded-lg border border-dashed border-sky-200 p-3">
                    No file uploaded yet (placeholder active).
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <Input
                    type="file"
                    accept={item.accept}
                    disabled={uploadingField === item.field}
                    onChange={(e) =>
                      handleUpload(item.field, e.target.files?.[0] ?? null)
                    }
                  />
                  {uploadingField === item.field && (
                    <Loader2 className="h-4 w-4 animate-spin text-sky-600 shrink-0" />
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Multi-file: Additional Company Certificates */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Other Official Company Certificates
            </CardTitle>
            <CardDescription>
              Upload additional verified company certificates shown on the About
              page.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(settings.company_certificates_paths || []).map((p) => (
              <div
                key={p}
                className="flex items-center justify-between rounded-lg border border-sky-100 p-2.5 text-xs"
              >
                <a
                  href={resolveUrl(p) || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-700 hover:underline truncate max-w-[200px]"
                >
                  {p.split("/").pop()}
                </a>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    handleRemove("company_certificates_paths", p)
                  }
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                </Button>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-sky-600 shrink-0" />
              <Input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) =>
                  handleUpload(
                    "company_certificates_paths",
                    e.target.files?.[0] ?? null
                  )
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Multi-file: Team Photographs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Team Photographs</CardTitle>
            <CardDescription>
              Upload official team photographs displayed on the Our Team page.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {(settings.team_photos_paths || []).map((p) => (
                <div
                  key={p}
                  className="relative rounded-lg border border-sky-100 overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveUrl(p) || ""}
                    alt="Team"
                    className="h-24 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemove("team_photos_paths", p)}
                    className="absolute right-1 top-1 rounded bg-red-600 p-1 text-white"
                    aria-label="Remove photo"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) =>
                handleUpload("team_photos_paths", e.target.files?.[0] ?? null)
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
