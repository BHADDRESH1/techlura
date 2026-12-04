"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import type { CompanySettings } from "@/lib/types/database";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function AdminSettings({ settings }: { settings: CompanySettings }) {
  const router = useRouter();
  const [form, setForm] = useState({
    google_form_url: settings.google_form_url || "",
    upi_id: settings.upi_id || "",
    upi_instructions: settings.upi_instructions || "",
    authorized_signatory_name: settings.authorized_signatory_name || "",
    authorized_signatory_title: settings.authorized_signatory_title || "",
    contact_email: settings.contact_email || "",
    contact_phone: settings.contact_phone || "",
    street_address: settings.street_address || "",
    website_url: settings.website_url || "",
    linkedin_url: settings.social_links?.LinkedIn || "",
    instagram_url: settings.social_links?.Instagram || "",
    github_url: settings.social_links?.GitHub || "",
    allowed_submission_extensions:
      settings.allowed_submission_extensions.join(", "),
    max_submission_size_mb: settings.max_submission_size_mb,
  });

  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);

    try {
      const social_links: Record<string, string> = {};
      if (form.linkedin_url.trim())
        social_links.LinkedIn = form.linkedin_url.trim();
      if (form.instagram_url.trim())
        social_links.Instagram = form.instagram_url.trim();
      if (form.github_url.trim()) social_links.GitHub = form.github_url.trim();

      const extensions = form.allowed_submission_extensions
        .split(",")
        .map((s) => s.trim().replace(/^\./, "").toLowerCase())
        .filter(Boolean);

      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          google_form_url: form.google_form_url,
          upi_id: form.upi_id,
          upi_instructions: form.upi_instructions,
          authorized_signatory_name: form.authorized_signatory_name,
          authorized_signatory_title: form.authorized_signatory_title,
          contact_email: form.contact_email,
          contact_phone: form.contact_phone,
          street_address: form.street_address,
          website_url: form.website_url,
          social_links,
          allowed_submission_extensions: extensions,
          max_submission_size_mb: Number(form.max_submission_size_mb),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          type: "error",
          text: data.error || "Failed to save settings.",
        });
      } else {
        setBanner({
          type: "success",
          text: "Portal settings saved successfully.",
        });
        router.refresh();
      }
    } catch {
      setBanner({ type: "error", text: "Network error." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B2545]">
          Portal &amp; Payment Settings
        </h2>
        <p className="text-sm text-slate-600">
          Configure the external Google Form URL, UPI instructions, certificate
          signatory details, official contact fields, and submission upload rules.
        </p>
      </div>

      {banner && (
        <Alert variant={banner.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{banner.text}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
        {/* Manual Payment & Google Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Manual UPI Payment &amp; Google Form Integration
            </CardTitle>
            <CardDescription>
              Until your Google Form URL is saved here, interns see a setup
              placeholder instead of a live payment form link.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Payment Screenshot Google Form URL</Label>
                <Input
                  type="url"
                  placeholder="https://docs.google.com/forms/d/..."
                  value={form.google_form_url}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, google_form_url: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Official UPI ID (Optional)</Label>
                <Input
                  placeholder="techlura@upi"
                  value={form.upi_id}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, upi_id: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>UPI Payment Instructions</Label>
              <Textarea
                rows={3}
                value={form.upi_instructions}
                onChange={(e) =>
                  setForm((p) => ({ ...p, upi_instructions: e.target.value }))
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Certificate Signatory */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Certificate Authorized Signatory
            </CardTitle>
            <CardDescription>
              Rendered on issued certificate PDFs. Leave blank until finalized.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Authorized Signatory Name</Label>
              <Input
                placeholder="e.g. Kaku Krishna Priya"
                value={form.authorized_signatory_name}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    authorized_signatory_name: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Authorized Signatory Title</Label>
              <Input
                placeholder="e.g. Founder – TECHLURA"
                value={form.authorized_signatory_title}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    authorized_signatory_title: e.target.value,
                  }))
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Official Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Configurable Contact Details
            </CardTitle>
            <CardDescription>
              Leave fields blank if not ready to publish; the site never invents
              missing contact info.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Official Contact Email</Label>
                <Input
                  type="email"
                  value={form.contact_email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contact_email: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Official Phone Number</Label>
                <Input
                  value={form.contact_phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contact_phone: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Street Address</Label>
                <Input
                  value={form.street_address}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, street_address: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Website URL</Label>
                <Input
                  type="url"
                  value={form.website_url}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, website_url: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>LinkedIn URL</Label>
                <Input
                  value={form.linkedin_url}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, linkedin_url: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Instagram URL</Label>
                <Input
                  value={form.instagram_url}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, instagram_url: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>GitHub URL</Label>
                <Input
                  value={form.github_url}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, github_url: e.target.value }))
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submission File Policies */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Intern Submission Upload Rules
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Permitted File Extensions (comma-separated)</Label>
              <Input
                value={form.allowed_submission_extensions}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    allowed_submission_extensions: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Maximum File Size (MB)</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={form.max_submission_size_mb}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    max_submission_size_mb: Number(e.target.value),
                  }))
                }
              />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving Settings...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save All Settings
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
