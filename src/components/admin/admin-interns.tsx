"use client";

import React, { useMemo, useState } from "react";
import { Search, User } from "lucide-react";
import type {
  Certificate,
  Enrollment,
  InternshipProgram,
  Profile,
  Submission,
} from "@/lib/types/database";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate, formatINR } from "@/lib/utils";

interface AdminInternsProps {
  interns: Profile[];
  programs: InternshipProgram[];
  enrollments: Enrollment[];
  submissions: Submission[];
  certificates: Certificate[];
}

export function AdminInterns({
  interns,
  programs,
  enrollments,
  submissions,
  certificates,
}: AdminInternsProps) {
  const [search, setSearch] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [selectedIntern, setSelectedIntern] = useState<Profile | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return interns.filter((intern) => {
      const matchesSearch =
        !q ||
        intern.full_name.toLowerCase().includes(q) ||
        intern.email.toLowerCase().includes(q);
      if (!matchesSearch) return false;

      if (programFilter === "all") return true;
      return enrollments.some(
        (e) => e.intern_id === intern.id && e.program_id === programFilter
      );
    });
  }, [interns, search, programFilter, enrollments]);

  const internEnrollments = selectedIntern
    ? enrollments.filter((e) => e.intern_id === selectedIntern.id)
    : [];
  const internSubmissions = selectedIntern
    ? submissions.filter((s) => s.intern_id === selectedIntern.id)
    : [];
  const internCertificates = selectedIntern
    ? certificates.filter((c) => c.intern_id === selectedIntern.id)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B2545]">
          Intern Management
        </h2>
        <p className="text-sm text-slate-600">
          Search registered interns, filter by enrolled program, and inspect
          enrollment, submission, and certificate histories.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by intern name or email..."
            className="pl-9"
          />
        </div>
        <Select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="sm:w-72"
        >
          <option value="all">All Programs</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <User className="h-8 w-8 text-sky-600 mx-auto mb-2" />
          <p className="font-semibold text-[#0B2545]">No matching interns</p>
          <p className="text-sm text-slate-500">
            Adjust your search query or program filter.
          </p>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-sky-100 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-sky-50/70 text-xs uppercase tracking-wider text-[#0B2545] border-b border-sky-100">
              <tr>
                <th className="px-4 py-3">Intern</th>
                <th className="px-4 py-3">College / Academic</th>
                <th className="px-4 py-3">Enrollments</th>
                <th className="px-4 py-3">Certificates</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((intern) => {
                const enrCount = enrollments.filter(
                  (e) => e.intern_id === intern.id
                ).length;
                const certCount = certificates.filter(
                  (c) => c.intern_id === intern.id
                ).length;

                return (
                  <tr key={intern.id} className="hover:bg-sky-50/30">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0B2545]">
                        {intern.full_name}
                      </p>
                      <p className="text-xs text-slate-500">{intern.email}</p>
                      {intern.phone && (
                        <p className="text-xs text-slate-500">{intern.phone}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-700">{intern.college || "—"}</p>
                      <p className="text-xs text-slate-500">
                        {[intern.degree, intern.department, intern.academic_year]
                          .filter(Boolean)
                          .join(" • ") || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="default">{enrCount}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={certCount > 0 ? "success" : "outline"}>
                        {certCount}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(intern.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedIntern(intern)}
                      >
                        Inspect
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={Boolean(selectedIntern)}
        onOpenChange={(open) => {
          if (!open) setSelectedIntern(null);
        }}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedIntern?.full_name}</DialogTitle>
          </DialogHeader>
          {selectedIntern && (
            <div className="space-y-5 text-sm">
              <div className="grid gap-3 sm:grid-cols-2 rounded-xl border border-sky-100 bg-sky-50/40 p-4">
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="font-semibold">{selectedIntern.email}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="font-semibold">{selectedIntern.phone || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">College</p>
                  <p className="font-semibold">
                    {selectedIntern.college || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Academic Info</p>
                  <p className="font-semibold">
                    {[
                      selectedIntern.degree,
                      selectedIntern.department,
                      selectedIntern.academic_year,
                    ]
                      .filter(Boolean)
                      .join(" • ") || "—"}
                  </p>
                </div>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">
                    Enrollment History ({internEnrollments.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {internEnrollments.length === 0 ? (
                    <p className="text-xs text-slate-500">No enrollments.</p>
                  ) : (
                    internEnrollments.map((e) => (
                      <div
                        key={e.id}
                        className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-[#0B2545]">
                            {e.program?.title || "Program"}
                          </span>{" "}
                          ({e.duration_snapshot} &bull;{" "}
                          {formatINR(e.fee_snapshot)})
                        </div>
                        <Badge
                          variant={
                            e.status === "approved"
                              ? "success"
                              : e.status === "rejected"
                                ? "destructive"
                                : "warning"
                          }
                        >
                          {e.status}
                        </Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">
                    Submission History ({internSubmissions.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {internSubmissions.length === 0 ? (
                    <p className="text-xs text-slate-500">No submissions.</p>
                  ) : (
                    internSubmissions.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5 text-xs"
                      >
                        <span>
                          {s.file_name} ({formatDate(s.submitted_at)})
                        </span>
                        <Badge>{s.status}</Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">
                    Certificates ({internCertificates.length})
                  </CardTitle>
                  <CardDescription>
                    Certificates issued to this intern
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {internCertificates.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No certificates issued yet.
                    </p>
                  ) : (
                    internCertificates.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5 text-xs"
                      >
                        <span className="font-mono font-semibold">
                          {c.certificate_number}
                        </span>
                        <span>{c.program_title_snapshot}</span>
                        <Badge variant={c.is_valid ? "success" : "destructive"}>
                          {c.is_valid ? "Valid" : "Revoked"}
                        </Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
