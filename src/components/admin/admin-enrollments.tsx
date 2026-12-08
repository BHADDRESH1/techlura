"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Loader2, Search, XCircle } from "lucide-react";
import type { Enrollment } from "@/lib/types/database";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn, formatDate, formatINR } from "@/lib/utils";

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "pending_verification", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
] as const;

export function AdminEnrollments({
  enrollments,
}: {
  enrollments: Enrollment[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrollments.filter((e) => {
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (e.intern?.full_name || "").toLowerCase().includes(q) ||
        (e.intern?.email || "").toLowerCase().includes(q) ||
        (e.program?.title || "").toLowerCase().includes(q)
      );
    });
  }, [enrollments, statusFilter, search]);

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
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#0B2545]">
          Enrollment &amp; Payment Verification
        </h2>
        <p className="text-sm text-slate-600">
          Verify UPI payments against Google Form submissions before approving
          enrollments and unlocking Task &amp; Guidelines PDFs.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white p-1 overflow-x-auto">
          {STATUS_TABS.map((tab) => {
            const count =
              tab.id === "all"
                ? enrollments.length
                : enrollments.filter((e) => e.status === tab.id).length;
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

        <div className="relative md:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search intern, email, program..."
            className="pl-10"
          />
        </div>
      </div>

      {feedback && (
        <Alert variant={feedback.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}

      {filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <Clock className="h-8 w-8 text-[#1D4ED8] mx-auto mb-2" />
          <p className="font-semibold text-[#0B2545]">No enrollments found</p>
          <p className="text-xs text-slate-500 mt-1">
            Adjust your filter tab or search query.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((enr) => (
            <Card key={enr.id}>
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
                    <p className="text-sm font-medium text-[#1D4ED8] pt-1">
                      {enr.program?.title || "Program"} &bull;{" "}
                      {enr.duration_snapshot} &bull;{" "}
                      <strong className="tabular-nums">
                        {formatINR(enr.fee_snapshot)}
                      </strong>
                    </p>
                  </div>

                  <div className="text-xs text-slate-500 sm:text-right">
                    <p>Requested: {formatDate(enr.created_at)}</p>
                    {enr.verified_at && (
                      <p>Decision: {formatDate(enr.verified_at)}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center pt-3 border-t border-slate-100">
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
