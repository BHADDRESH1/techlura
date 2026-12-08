"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  GitBranch,
  Loader2,
  RotateCcw,
  Search,
  Share2,
  XCircle,
} from "lucide-react";
import type { Submission } from "@/lib/types/database";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn, formatDate } from "@/lib/utils";

const SUBMISSION_TABS = [
  { id: "all", label: "All" },
  { id: "submitted", label: "Submitted" },
  { id: "under_review", label: "Under Review" },
  { id: "revision_required", label: "Revision" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
] as const;

export function AdminSubmissions({
  submissions,
}: {
  submissions: Submission[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (s.intern?.full_name || "").toLowerCase().includes(q) ||
        (s.intern?.email || "").toLowerCase().includes(q) ||
        (s.task?.program?.title || "").toLowerCase().includes(q) ||
        (s.task?.title || "").toLowerCase().includes(q)
      );
    });
  }, [submissions, statusFilter, search]);

  const handleReview = async (
    submissionId: string,
    status: "under_review" | "revision_required" | "approved" | "rejected"
  ) => {
    setSavingId(submissionId);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/submissions/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submission_id: submissionId,
          status,
          admin_feedback:
            feedbackMap[submissionId] ??
            submissions.find((s) => s.id === submissionId)?.admin_feedback ??
            "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          type: "error",
          text: data.error || "Failed to update submission.",
        });
      } else {
        setBanner({
          type: "success",
          text: `Submission marked as ${status.replace("_", " ")}.`,
        });
        router.refresh();
      }
    } catch {
      setBanner({ type: "error", text: "Network error." });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#0B2545]">
          Submission Management &amp; Reviews
        </h2>
        <p className="text-sm text-slate-600">
          Download project deliverables, inspect GitHub repositories &amp;
          LinkedIn posts, provide review feedback, and approve or request
          revisions.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white p-1 overflow-x-auto">
          {SUBMISSION_TABS.map((tab) => {
            const count =
              tab.id === "all"
                ? submissions.length
                : submissions.filter((s) => s.status === tab.id).length;
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  active
                    ? "bg-[#0B2545] text-white shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 text-[10px] tabular-nums",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative lg:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search intern, program, task..."
            className="pl-10"
          />
        </div>
      </div>

      {banner && (
        <Alert variant={banner.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{banner.text}</AlertDescription>
        </Alert>
      )}

      {filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <FileCheck2 className="h-8 w-8 text-[#1D4ED8] mx-auto mb-2" />
          <p className="font-semibold text-[#0B2545]">No submissions found</p>
          <p className="text-xs text-slate-500 mt-1">
            Adjust your status filter or search query.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((sub) => (
            <Card key={sub.id}>
              <CardContent className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#0B2545]">
                        {sub.intern?.full_name || "Intern"}
                      </h3>
                      <Badge
                        variant={
                          sub.status === "approved"
                            ? "success"
                            : sub.status === "rejected"
                              ? "destructive"
                              : sub.status === "revision_required"
                                ? "warning"
                                : "cyan"
                        }
                      >
                        {sub.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      {sub.intern?.email} &bull;{" "}
                      <span className="font-semibold text-[#1D4ED8]">
                        {sub.task?.program?.title || "Program"}
                        {sub.enrollment?.duration_snapshot
                          ? ` (${sub.enrollment.duration_snapshot})`
                          : ""}
                      </span>{" "}
                      &bull; Task:{" "}
                      <span className="font-semibold text-slate-700">
                        {sub.task?.title || "Task"}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600">
                      File: <strong>{sub.file_name}</strong> (
                      {(sub.file_size / (1024 * 1024)).toFixed(2)} MB) &bull;
                      Submitted {formatDate(sub.submitted_at)}
                    </p>
                    {(sub.github_repo_url || sub.linkedin_post_url) && (
                      <div className="pt-1 flex flex-wrap gap-2">
                        {sub.github_repo_url && (
                          <Button asChild size="sm" variant="outline">
                            <a
                              href={sub.github_repo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <GitBranch className="h-3.5 w-3.5 text-[#0B2545]" />
                              Open GitHub Repo
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </Button>
                        )}
                        {sub.linkedin_post_url && (
                          <Button asChild size="sm" variant="outline">
                            <a
                              href={sub.linkedin_post_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Share2 className="h-3.5 w-3.5 text-[#0A66C2]" />
                              Open LinkedIn Post
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </Button>
                        )}
                      </div>
                    )}
                    {sub.intern_notes && (
                      <p className="mt-1.5 text-xs text-slate-700 rounded-xl bg-sky-50/70 p-2.5 border border-sky-100">
                        Intern Notes: {sub.intern_notes}
                      </p>
                    )}
                  </div>

                  <Button asChild size="sm" variant="outline">
                    <a
                      href={`/api/admin/submissions/${sub.id}/download`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download File
                    </a>
                  </Button>
                </div>

                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center pt-3 border-t border-slate-100">
                  <Input
                    placeholder="Admin feedback / review remarks..."
                    value={feedbackMap[sub.id] ?? sub.admin_feedback ?? ""}
                    onChange={(e) =>
                      setFeedbackMap((prev) => ({
                        ...prev,
                        [sub.id]: e.target.value,
                      }))
                    }
                    className="flex-1"
                  />

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={savingId === sub.id}
                      onClick={() => handleReview(sub.id, "under_review")}
                    >
                      Under Review
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={savingId === sub.id}
                      onClick={() => handleReview(sub.id, "revision_required")}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Request Revision
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={savingId === sub.id}
                      onClick={() => handleReview(sub.id, "approved")}
                    >
                      {savingId === sub.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={savingId === sub.id}
                      onClick={() => handleReview(sub.id, "rejected")}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
