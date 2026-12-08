"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Edit2,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import type { InternshipProgram } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatINR } from "@/lib/utils";

interface DurationDraft {
  id?: string;
  duration_label: string;
  fee: number;
  sort_order: number;
  is_active: boolean;
}

export function AdminPrograms({
  programs,
  publicBaseUrl,
}: {
  programs: InternshipProgram[];
  publicBaseUrl?: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<InternshipProgram | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingProgram, setDeletingProgram] = useState(false);

  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("");
  const [description, setDescription] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [githubRequired, setGithubRequired] = useState(false);
  const [linkedinRequired, setLinkedinRequired] = useState(false);
  const [durations, setDurations] = useState<DurationDraft[]>([]);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [clearThumbnail, setClearThumbnail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const DEFAULT_THUMB_BY_SLUG: Record<string, string> = {
    "web-development": "/programs/web-development.jpg",
    "full-stack-development": "/programs/full-stack-development.jpg",
    "python-development": "/programs/python-development.jpg",
    "ai-machine-learning": "/programs/ai-machine-learning.jpg",
    "artificial-intelligence-machine-learning": "/programs/ai-machine-learning.jpg",
    "generative-ai-internship-program": "/programs/ai-machine-learning.jpg",
    "ui-ux-design": "/programs/ui-ux-design.jpg",
    "data-science": "/programs/data-science.jpg",
  };

  const resolveThumbUrl = (path: string | null | undefined, slug?: string) => {
    if (path) {
      if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("/")
      ) {
        return path;
      }
      if (publicBaseUrl) {
        return `${publicBaseUrl}/storage/v1/object/public/public-assets/${path.replace(/^\/+/, "")}`;
      }
    }
    return (slug && DEFAULT_THUMB_BY_SLUG[slug]) || "/programs/web-development.jpg";
  };

  const openCreate = () => {
    setEditing(null);
    setCreating(true);
    setTitle("");
    setDomain("");
    setDescription("");
    setSkillsText("HTML5, CSS3, JavaScript");
    setIsPublished(true);
    setGithubRequired(false);
    setLinkedinRequired(false);
    setThumbnailFile(null);
    setClearThumbnail(false);
    setDurations([
      { duration_label: "15 Days", fee: 999, sort_order: 1, is_active: true },
      { duration_label: "1 Month", fee: 1500, sort_order: 2, is_active: true },
      { duration_label: "2 Months", fee: 2000, sort_order: 3, is_active: true },
    ]);
  };

  const openEdit = (prog: InternshipProgram) => {
    setCreating(false);
    setEditing(prog);
    setTitle(prog.title);
    setDomain(prog.domain);
    setDescription(prog.description);
    setSkillsText(prog.skills.join(", "));
    setIsPublished(prog.is_published);
    setGithubRequired(Boolean(prog.github_required));
    setLinkedinRequired(Boolean(prog.linkedin_required));
    setThumbnailFile(null);
    setClearThumbnail(false);
    setDurations(
      prog.durations && prog.durations.length > 0
        ? prog.durations.map((d) => ({
            id: d.id,
            duration_label: d.duration_label,
            fee: d.fee,
            sort_order: d.sort_order,
            is_active: d.is_active,
          }))
        : [
            {
              duration_label: "15 Days",
              fee: 999,
              sort_order: 1,
              is_active: true,
            },
            {
              duration_label: "1 Month",
              fee: 1500,
              sort_order: 2,
              is_active: true,
            },
            {
              duration_label: "2 Months",
              fee: 2000,
              sort_order: 3,
              is_active: true,
            },
          ]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        id: editing?.id,
        title,
        domain,
        description,
        skills: skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        is_published: isPublished,
        github_required: githubRequired,
        linkedin_required: linkedinRequired,
        clear_thumbnail: clearThumbnail,
        durations: durations.map((d, index) => ({
          ...d,
          sort_order: index + 1,
        })),
      };

      const fd = new FormData();
      fd.append("payload", JSON.stringify(payload));
      if (thumbnailFile) {
        fd.append("thumbnail", thumbnailFile);
      }

      const res = await fetch("/api/admin/programs", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Failed to save program.",
        });
      } else {
        setFeedback({
          type: "success",
          text: editing
            ? "Program updated successfully."
            : "Program created successfully.",
        });
        setEditing(null);
        setCreating(false);
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error." });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (prog: InternshipProgram) => {
    setTogglingId(prog.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/programs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: prog.id,
          is_published: !prog.is_published,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Unable to change publish state.",
        });
      } else {
        setFeedback({
          type: "success",
          text: `${prog.title} ${!prog.is_published ? "published" : "unpublished"}.`,
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error." });
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingProgram(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/programs?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Unable to delete program.",
        });
      } else {
        setFeedback({ type: "success", text: "Program deleted." });
        router.refresh();
      }
    } finally {
      setDeletingProgram(false);
      setConfirmDeleteId(null);
    }
  };

  const modalOpen = Boolean(editing || creating);
  const editingThumbUrl = resolveThumbUrl(editing?.thumbnail_path, editing?.slug);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2545]">
            Internship Programs
          </h2>
          <p className="text-sm text-slate-600">
            Create, edit, publish/unpublish, configure GitHub/LinkedIn submission
            settings, update fees and durations, and replace program images.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Program
        </Button>
      </div>

      {feedback && (
        <Alert variant={feedback.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {programs.map((prog) => {
          const thumbUrl = resolveThumbUrl(prog.thumbnail_path, prog.slug);
          return (
            <Card key={prog.id} className="overflow-hidden">
              {thumbUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumbUrl}
                  alt={prog.title}
                  className="aspect-video w-full object-cover border-b border-sky-100"
                />
              )}
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={prog.is_published ? "success" : "warning"}>
                    {prog.is_published ? "Published" : "Unpublished"}
                  </Badge>
                  <span className="text-xs text-slate-500">{prog.domain}</span>
                </div>
                <CardTitle className="pt-1">{prog.title}</CardTitle>
                <CardDescription>{prog.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2 text-xs">
                  {(prog.durations || []).map((d) => (
                    <span
                      key={d.id}
                      className={`rounded-md border px-2.5 py-1 font-semibold ${
                        d.is_active
                          ? "border-sky-200 bg-sky-50 text-[#0B2545]"
                          : "border-slate-200 bg-slate-50 text-slate-400 line-through"
                      }`}
                    >
                      {d.duration_label}: {formatINR(d.fee)}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(prog)}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit Program &amp; Fees
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={togglingId === prog.id}
                    onClick={() => handleTogglePublish(prog)}
                  >
                    {prog.is_published ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Publish
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setConfirmDeleteId(prog.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          if (!open) {
            setEditing(null);
            setCreating(false);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit ${editing.title}` : "Create Internship Program"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Program Title *</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Domain *</Label>
                <Input
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Description *</Label>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Skills Covered (comma-separated) *</Label>
              <Input
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 items-start">
              <div className="space-y-2">
                <Label>Program Thumbnail (PNG/JPG/WEBP)</Label>
                <Input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    setThumbnailFile(e.target.files?.[0] ?? null);
                    if (e.target.files?.[0]) setClearThumbnail(false);
                  }}
                />
                {editingThumbUrl && !clearThumbnail && (
                  <div className="flex items-center justify-between gap-2 rounded border border-sky-100 p-2 text-xs">
                    <span className="text-slate-600 truncate">
                      Current thumbnail uploaded
                    </span>
                    <button
                      type="button"
                      className="text-red-600 font-semibold hover:underline cursor-pointer"
                      onClick={() => setClearThumbnail(true)}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
              <div className="space-y-2.5 pt-2">
                <label className="flex items-center gap-2 text-sm font-medium text-[#0B2545] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Published on public website
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={githubRequired}
                    onChange={(e) => setGithubRequired(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Require GitHub Repository URL in intern submissions
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={linkedinRequired}
                    onChange={(e) => setLinkedinRequired(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Require LinkedIn Post URL in intern submissions
                </label>
              </div>
            </div>

            <div className="space-y-2 border-t border-sky-100 pt-3">
              <div className="flex items-center justify-between">
                <Label>Durations &amp; Fees (INR)</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setDurations((prev) => [
                      ...prev,
                      {
                        duration_label: "3 Months",
                        fee: 2500,
                        sort_order: prev.length + 1,
                        is_active: true,
                      },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Duration
                </Button>
              </div>
              <div className="space-y-2">
                {durations.map((dur, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-2 items-center"
                  >
                    <Input
                      className="col-span-5"
                      value={dur.duration_label}
                      placeholder="Duration label"
                      onChange={(e) =>
                        setDurations((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, duration_label: e.target.value }
                              : item
                          )
                        )
                      }
                    />
                    <Input
                      className="col-span-3"
                      type="number"
                      min={0}
                      value={dur.fee}
                      onChange={(e) =>
                        setDurations((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, fee: Number(e.target.value) }
                              : item
                          )
                        )
                      }
                    />
                    <label className="col-span-2 flex items-center gap-1 text-xs">
                      <input
                        type="checkbox"
                        checked={dur.is_active}
                        onChange={(e) =>
                          setDurations((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, is_active: e.target.checked }
                                : item
                            )
                          )
                        }
                      />
                      Active
                    </label>
                    <div className="col-span-2 flex justify-end">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        disabled={durations.length <= 1}
                        aria-label="Remove duration"
                        onClick={() =>
                          setDurations((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditing(null);
                  setCreating(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Program"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteId(null);
        }}
        title="Delete Internship Program"
        description="Are you sure you want to delete this internship program? Programs with active enrollments cannot be removed safely."
        confirmLabel="Delete Program"
        loading={deletingProgram}
        onConfirm={() => {
          if (confirmDeleteId) void handleDelete(confirmDeleteId);
        }}
      />
    </div>
  );
}
