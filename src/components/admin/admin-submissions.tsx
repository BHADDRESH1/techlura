"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  GitBranch,
  Loader2,
  RotateCcw,
  Share2,
  XCircle,
} from "lucide-react";
import type { Submission } from "@/lib/types/database";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { formatDate } from "@/lib/utils";

export function AdminSubmissions({
  submissions,
}: {
  submissions: Submission[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("all");
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered = submissions.filter((s) =>
    statusFilter === "all" ? true : s.status === statusFilter
  );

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2545]">
            Submission Management
          </h2>
          <p className="text-sm text-slate-600">
            Download submitted intern work, review deliverables, add feedback,
            and approve, reject, or request revisions.
          </p>
        </div>

        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:w-56"
        >
          <option value="all">All Submissions</option>
          <option value="submitted">Submitted</option>
          <option value="under_review">Under Review</option>
          <option value="revision_required">Revision Required</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </Select>
      </div>

      {banner && (
        <Alert variant={banner.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{banner.text}</AlertDescription>
        </Alert>
      )}

      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <FileCheck2 className="h-8 w-8 text-sky-600 mx-auto mb-2" />
          <p className="font-semibold text-[#0B2545]">No submissions found</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((sub) => (
            <Card key={sub.id} className="border-sky-100">
              <CardContent className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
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
                                : "sky"
                        }
                      >
                        {sub.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      {sub.intern?.email} &bull;{" "}
                      <span className="font-semibold text-sky-800">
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
                              <Share2 className="h-3.5 w-3.5 text-sky-700" />
                              Open LinkedIn Post
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </Button>
                        )}
                      </div>
                    )}
                    {sub.intern_notes && (
                      <p className="mt-1 text-xs text-slate-700 rounded bg-sky-50/70 p-2 border border-sky-100">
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

                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center pt-2 border-t border-sky-50">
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
