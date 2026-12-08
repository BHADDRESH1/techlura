"use client";

import React from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  History,
  Mail,
  Users,
} from "lucide-react";
import type {
  AdminAuditLog,
  Certificate,
  ContactEnquiry,
  Enrollment,
  Profile,
  Submission,
} from "@/lib/types/database";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/ui/metric-card";
import { formatDate, formatINR } from "@/lib/utils";

interface AdminOverviewProps {
  interns: Profile[];
  enrollments: Enrollment[];
  submissions: Submission[];
  certificates: Certificate[];
  enquiries: ContactEnquiry[];
  auditLogs: AdminAuditLog[];
  onNavigate: (section: string) => void;
}

export function AdminOverview({
  interns,
  enrollments,
  submissions,
  certificates,
  enquiries,
  auditLogs,
  onNavigate,
}: AdminOverviewProps) {
  const pendingVerificationsList = enrollments.filter(
    (e) => e.status === "pending_verification"
  );
  const approvedEnrollments = enrollments.filter(
    (e) => e.status === "approved"
  ).length;
  const pendingSubmissionsList = submissions.filter(
    (s) => s.status === "submitted" || s.status === "under_review"
  );
  const approvedSubmissions = submissions.filter(
    (s) => s.status === "approved"
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#0B2545]">
          Executive Dashboard Overview
        </h2>
        <p className="text-sm text-slate-600">
          Real-time operational snapshot of TECHLURA interns, enrollment
          verifications, work reviews, and certificate issuance.
        </p>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Registered Interns"
          value={interns.length}
          sublabel="Active portal profiles"
          icon={Users}
          tone="navy"
          onClick={() => onNavigate("interns")}
        />
        <MetricCard
          label="Pending Verifications"
          value={pendingVerificationsList.length}
          sublabel={`${approvedEnrollments} approved / ${enrollments.length} total`}
          icon={Clock}
          tone="amber"
          onClick={() => onNavigate("enrollments")}
        />
        <MetricCard
          label="Pending Submissions"
          value={pendingSubmissionsList.length}
          sublabel={`${approvedSubmissions} approved deliverables`}
          icon={FileCheck2}
          tone="blue"
          onClick={() => onNavigate("submissions")}
        />
        <MetricCard
          label="Certificates Issued"
          value={certificates.length}
          sublabel="QR-verifiable credentials"
          icon={Award}
          tone="cyan"
          onClick={() => onNavigate("certificates")}
        />
      </div>

      {/* Action Queues Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <ClipboardCheck className="h-4 w-4 text-amber-600" />
                Enrollments Awaiting Verification
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("enrollments")}
              >
                Open Queue
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <CardDescription>
              Verify UPI payments against Google Form entries
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            {pendingVerificationsList.length === 0 ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>All enrollment requests have been reviewed.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingVerificationsList.slice(0, 4).map((enr) => (
                  <div
                    key={enr.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B2545] truncate">
                        {enr.intern?.full_name || "Intern"}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {enr.program?.title} &bull; {enr.duration_snapshot} &bull;{" "}
                        {formatINR(enr.fee_snapshot)}
                      </p>
                    </div>
                    <Badge variant="warning" className="shrink-0">
                      Pending
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileCheck2 className="h-4 w-4 text-[#1D4ED8]" />
                Submissions Awaiting Review
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("submissions")}
              >
                Review All
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <CardDescription>
              Inspect deliverables, GitHub repositories, and LinkedIn posts
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            {pendingSubmissionsList.length === 0 ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>No pending submissions in the review queue.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingSubmissionsList.slice(0, 4).map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B2545] truncate">
                        {sub.intern?.full_name || "Intern"}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {sub.task?.program?.title || "Program"} &bull;{" "}
                        {sub.task?.title || sub.file_name}
                      </p>
                    </div>
                    <Badge variant="cyan" className="shrink-0">
                      {sub.status.replace("_", " ")}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Enquiries & Audit Log Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Mail className="h-4 w-4 text-sky-600" />
                Recent Contact Enquiries
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("enquiries")}
              >
                Manage All
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <CardDescription>
              Latest messages from Contact Us form
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            {enquiries.length === 0 ? (
              <p className="text-sm text-slate-500">No enquiries yet.</p>
            ) : (
              <div className="space-y-3">
                {enquiries.slice(0, 5).map((enq) => (
                  <div
                    key={enq.id}
                    className="rounded-xl border border-slate-200/80 bg-[#F8FBFF] p-3.5 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0B2545]">
                        {enq.full_name}
                      </span>
                      <Badge
                        variant={
                          enq.status === "resolved"
                            ? "success"
                            : enq.status === "reviewed"
                              ? "sky"
                              : "warning"
                        }
                      >
                        {enq.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {enq.email} &bull; {enq.enquiry_type} &bull;{" "}
                      {formatDate(enq.created_at)}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-700 line-clamp-2">
                      {enq.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="h-4 w-4 text-sky-600" />
                Recent Admin Audit Logs
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("audit_logs")}
              >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <CardDescription>
              Security trail of verifications, approvals, certificates, and
              updates
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            {auditLogs.length === 0 ? (
              <p className="text-sm text-slate-500">No audit entries yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {auditLogs.slice(0, 10).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/40 p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-semibold text-[#0B2545]">
                        {log.action}
                      </span>
                      <p className="text-slate-500">
                        {log.entity_type}
                        {log.entity_id
                          ? ` • ${log.entity_id.slice(0, 8)}...`
                          : ""}
                      </p>
                    </div>
                    <span className="text-slate-400 shrink-0">
                      {formatDate(log.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
