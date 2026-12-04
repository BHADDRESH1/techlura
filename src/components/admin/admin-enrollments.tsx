"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import type { Enrollment } from "@/lib/types/database";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { formatDate, formatINR } from "@/lib/utils";

export function AdminEnrollments({
  enrollments,
}: {
  enrollments: Enrollment[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered = enrollments.filter((e) =>
    statusFilter === "all" ? true : e.status === statusFilter
  );

  const handleVerify = async (
    enrollmentId: string,
    status: "pending_verification" | "approved" | "rejected"
  ) => {
    setSavingId(enrollmentId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/enrollments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollment_id: enrollmentId,
          status,
          admin_remarks:
            remarks[enrollmentId] ??
            enrollments.find((e) => e.id === enrollmentId)?.admin_remarks ??
            "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Failed to update enrollment status.",
        });
      } else {
        setFeedback({
          type: "success",
          text: `Enrollment updated to ${status.replace("_", " ")}.`,
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error." });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2545]">
            Enrollment Verification
          </h2>
          <p className="text-sm text-slate-600">
            Manually verify UPI payments against Google Form entries before
            approving enrollments and unlocking task PDFs.
          </p>
        </div>

        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:w-56"
        >
          <option value="all">All Statuses</option>
          <option value="pending_verification">Pending Verification</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </Select>
      </div>

      {feedback && (
        <Alert variant={feedback.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}

      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <Clock className="h-8 w-8 text-sky-600 mx-auto mb-2" />
          <p className="font-semibold text-[#0B2545]">No enrollments found</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((enr) => (
            <Card key={enr.id} className="border-sky-100">
              <CardContent className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#0B2545]">
                        {enr.intern?.full_name || "Intern"}
                      </h3>
                      <Badge
                        variant={
                          enr.status === "approved"
                            ? "success"
                            : enr.status === "rejected"
                              ? "destructive"
                              : "warning"
                        }
                      >
                        {enr.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600">
                      {enr.intern?.email} &bull; Phone:{" "}
                      {enr.intern?.phone || "—"}
                    </p>
                    <p className="text-sm font-medium text-sky-800 pt-1">
                      {enr.program?.title || "Program"} &bull;{" "}
                      {enr.duration_snapshot} &bull;{" "}
                      <strong>{formatINR(enr.fee_snapshot)}</strong>
                    </p>
                  </div>

                  <div className="text-xs text-slate-500 text-right">
                    <p>Requested: {formatDate(enr.created_at)}</p>
                    {enr.verified_at && (
                      <p>Decision: {formatDate(enr.verified_at)}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center pt-2 border-t border-sky-50">
                  <Input
                    placeholder="Admin remarks (e.g., Verified UPI Ref #...)"
                    value={remarks[enr.id] ?? enr.admin_remarks ?? ""}
                    onChange={(e) =>
                      setRemarks((prev) => ({
                        ...prev,
                        [enr.id]: e.target.value,
                      }))
                    }
                    className="flex-1"
                  />

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={savingId === enr.id}
                      onClick={() => handleVerify(enr.id, "approved")}
                    >
                      {savingId === enr.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={savingId === enr.id}
                      onClick={() => handleVerify(enr.id, "rejected")}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                    {enr.status !== "pending_verification" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={savingId === enr.id}
                        onClick={() =>
                          handleVerify(enr.id, "pending_verification")
                        }
                      >
                        Reset Pending
                      </Button>
                    )}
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
