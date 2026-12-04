"use client";

import React from "react";
import {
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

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
  const pendingVerifications = enrollments.filter(
    (e) => e.status === "pending_verification"
  ).length;
  const approvedEnrollments = enrollments.filter(
    (e) => e.status === "approved"
  ).length;
  const pendingSubmissions = submissions.filter(
    (s) => s.status === "submitted" || s.status === "under_review"
  ).length;
  const approvedSubmissions = submissions.filter(
    (s) => s.status === "approved"
  ).length;

  const kpis = [
    {
      label: "Total Registered Interns",
      value: interns.length,
      icon: Users,
      section: "interns",
      accent: "text-[#0B2545]",
    },
    {
      label: "Total Enrollment Requests",
      value: enrollments.length,
      icon: ClipboardCheck,
      section: "enrollments",
      accent: "text-sky-700",
    },
    {
      label: "Pending Verifications",
      value: pendingVerifications,
      icon: Clock,
      section: "enrollments",
      accent: "text-amber-700",
    },
    {
      label: "Approved Enrollments",
      value: approvedEnrollments,
      icon: CheckCircle2,
      section: "enrollments",
      accent: "text-emerald-700",
    },
    {
      label: "Pending Submissions",
      value: pendingSubmissions,
      icon: FileCheck2,
      section: "submissions",
      accent: "text-amber-700",
    },
    {
      label: "Approved Submissions",
      value: approvedSubmissions,
      icon: CheckCircle2,
      section: "submissions",
      accent: "text-emerald-700",
    },
    {
      label: "Certificates Issued",
      value: certificates.length,
      icon: Award,
      section: "certificates",
      accent: "text-[#0B2545]",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B2545]">
          Dashboard Overview
        </h2>
        <p className="text-sm text-slate-600">
          Real-time snapshot of TECHLURA interns, enrollment verifications,
          submissions, and issued certificates.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.section)}
              className="text-left rounded-xl border border-sky-100 bg-white p-5 shadow-xs hover:border-sky-300 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </p>
                <Icon className={`h-4 w-4 ${kpi.accent}`} />
              </div>
              <p className={`mt-2 text-3xl font-extrabold ${kpi.accent}`}>
                {kpi.value}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Contact Enquiries */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Mail className="h-4 w-4 text-sky-600" />
                Recent Contact Enquiries
              </CardTitle>
              <button
                type="button"
                onClick={() => onNavigate("enquiries")}
                className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
              >
                Manage All
              </button>
            </div>
            <CardDescription>
              Latest messages from Contact Us form
            </CardDescription>
          </CardHeader>
          <CardContent>
            {enquiries.length === 0 ? (
              <p className="text-sm text-slate-500">No enquiries yet.</p>
            ) : (
              <div className="space-y-3">
                {enquiries.slice(0, 5).map((enq) => (
                  <div
                    key={enq.id}
                    className="rounded-lg border border-sky-100 bg-sky-50/30 p-3 text-sm"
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
                    <p className="text-xs text-slate-500">
                      {enq.email} &bull; {enq.enquiry_type} &bull;{" "}
                      {formatDate(enq.created_at)}
                    </p>
                    <p className="mt-1 text-xs text-slate-700 line-clamp-2">
                      {enq.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Admin Audit Logs */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="h-4 w-4 text-sky-600" />
                Recent Admin Audit Logs
              </CardTitle>
              <button
                type="button"
                onClick={() => onNavigate("audit_logs")}
                className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>
            <CardDescription>
              Security trail of verifications, approvals, certificates, and
              updates
            </CardDescription>
          </CardHeader>
          <CardContent>
            {auditLogs.length === 0 ? (
              <p className="text-sm text-slate-500">No audit entries yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {auditLogs.slice(0, 10).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-2.5 text-xs"
                  >
                    <div>
                      <span className="font-mono font-semibold text-[#0B2545]">
                        {log.action}
                      </span>
                      <p className="text-slate-500">
                        {log.entity_type}
                        {log.entity_id ? ` • ${log.entity_id.slice(0, 8)}...` : ""}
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
