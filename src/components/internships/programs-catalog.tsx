"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  ArrowRight,
  Code2,
  GitBranch,
  Share2,
} from "lucide-react";
import type {
  Enrollment,
  InternshipProgram,
  ProgramDuration,
} from "@/lib/types/database";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const UpiPaymentPanel = dynamic(
  () =>
    import("@/components/internships/upi-payment-panel").then(
      (mod) => mod.UpiPaymentPanel
    ),
  {
    loading: () => (
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-sky-50/50" />
    ),
  }
);

interface ProgramsCatalogProps {
  programs: InternshipProgram[];
  thumbnailUrls: Record<string, string | null>;
  userRole: "admin" | "intern" | null;
  upiQrUrl: string | null;
  upiId: string | null;
  upiInstructions: string | null;
  googleFormUrl: string | null;
  preselectedSlug?: string | null;
  supabaseConfigured: boolean;
  existingEnrollments?: Pick<Enrollment, "program_id" | "status">[];
}

export function ProgramsCatalog({
  programs,
  thumbnailUrls,
  userRole,
  upiQrUrl,
  upiId,
  upiInstructions,
  googleFormUrl,
  preselectedSlug,
  supabaseConfigured,
  existingEnrollments = [],
}: ProgramsCatalogProps) {
  const router = useRouter();
  const [selectedDurations, setSelectedDurations] = useState<
    Record<string, string>
  >(() => {
    const initial: Record<string, string> = {};
    for (const p of programs) {
      if (p.durations && p.durations.length > 0) {
        initial[p.id] = p.durations[0].id;
      }
    }
    return initial;
  });

  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdEnrollment, setCreatedEnrollment] = useState<{
    programTitle: string;
    durationLabel: string;
    feeAmount: number;
  } | null>(null);

  const getSelectedDuration = (
    program: InternshipProgram
  ): ProgramDuration | undefined => {
    const chosenId = selectedDurations[program.id];
    return (
      program.durations?.find((d) => d.id === chosenId) ??
      program.durations?.[0]
    );
  };

  const handleEnroll = async (program: InternshipProgram) => {
    setErrorMsg(null);
    const duration = getSelectedDuration(program);
    if (!duration) {
      setErrorMsg("No active duration options available for this program.");
      return;
    }

    if (!userRole) {
      router.push(`/login?next=/internships?program=${program.slug}`);
      return;
    }

    if (userRole === "admin") {
      setErrorMsg(
        "You are signed in as Administrator. Use an intern account to test enrollment."
      );
      return;
    }

    if (!supabaseConfigured) {
      setErrorMsg(
        "Supabase is not configured yet. Add Supabase credentials in .env.local to submit live enrollment requests."
      );
      return;
    }

    setEnrollingId(program.id);
    try {
      const res = await fetch("/api/intern/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          program_id: program.id,
          duration_id: duration.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit enrollment request.");
        return;
      }

      setCreatedEnrollment({
        programTitle: program.title,
        durationLabel: duration.duration_label,
        feeAmount: duration.fee,
      });
      router.refresh();
    } catch {
      setErrorMsg("Network error while creating enrollment request.");
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {errorMsg && (
        <Alert variant="destructive">
          <AlertTitle>Enrollment Notice</AlertTitle>
          <AlertDescription>{errorMsg}</AlertDescription>
        </Alert>
      )}

      {programs.length === 0 ? (
        <Card className="p-10 text-center">
          <GraduationCap className="h-10 w-10 text-sky-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#0B2545]">
            No Published Programs Available
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Check back soon or contact TECHLURA for upcoming internship cohorts.
          </p>
        </Card>
      ) : (
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {programs.map((program) => {
            const activeDur = getSelectedDuration(program);
            const thumb = thumbnailUrls[program.id];
            const isPreselected = preselectedSlug === program.slug;
            const activeEnrollment = existingEnrollments.find(
              (e) =>
                e.program_id === program.id &&
                (e.status === "pending_verification" || e.status === "approved")
            );

            return (
              <Card
                key={program.id}
                className={`group flex flex-col justify-between overflow-hidden transition-all duration-200 ${
                  isPreselected
                    ? "ring-2 ring-sky-500 border-sky-400 shadow-lg shadow-sky-900/10"
                    : "hover:-translate-y-1 hover:border-sky-300/90 hover:shadow-xl hover:shadow-sky-950/10"
                }`}
              >
                <div>
                  {/* Program Image */}
                  <div className="relative aspect-video w-full bg-gradient-to-br from-[#06152E] via-[#0B2545] to-sky-700 overflow-hidden">
                    {thumb && !failedImages[program.id] ? (
                      <>
                        <Image
                          src={thumb}
                          alt={program.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [program.id]: true,
                            }))
                          }
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06152E]/55 via-transparent to-transparent"
                        />
                      </>
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between p-5 text-white">
                        <div className="flex items-center justify-between">
                          <Badge className="bg-white/15 text-sky-100 border-white/20">
                            {program.domain}
                          </Badge>
                          <Code2 className="h-5 w-5 text-cyan-300" />
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-widest text-cyan-200 font-semibold">
                            TECHLURA Internship
                          </p>
                          <p className="text-lg font-bold leading-tight mt-0.5">
                            {program.title}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#06152E]/85 backdrop-blur-xs border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
                        {program.domain}
                      </span>
                      {activeDur && (
                        <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-0.5 text-xs font-extrabold text-[#0B2545] shadow-xs tabular-nums">
                          {formatINR(activeDur.fee)}
                        </span>
                      )}
                    </div>
                  </div>

                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-xl leading-snug">
                        {program.title}
                      </CardTitle>
                    </div>
                    <CardDescription className="line-clamp-3">
                      {program.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Skills */}
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        Skills Covered
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {program.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-[#0B2545] border border-slate-200/80"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {(program.github_required || program.linkedin_required) && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {program.github_required && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B2545]">
                            <GitBranch className="h-3 w-3 text-[#1D4ED8]" />
                            GitHub Repo
                          </span>
                        )}
                        {program.linkedin_required && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 border border-cyan-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-900">
                            <Share2 className="h-3 w-3 text-cyan-700" />
                            LinkedIn Share
                          </span>
                        )}
                      </div>
                    )}

                    {/* Compact Segmented Duration Selector */}
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-sky-600" />
                        Select Duration &amp; Fee
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {(program.durations || []).map((dur) => {
                          const selected = activeDur?.id === dur.id;
                          return (
                            <button
                              key={dur.id}
                              type="button"
                              onClick={() =>
                                setSelectedDurations((prev) => ({
                                  ...prev,
                                  [program.id]: dur.id,
                                }))
                              }
                              className={`min-w-0 flex flex-col items-center justify-center rounded-xl border px-1.5 py-2.5 text-center transition-all cursor-pointer ${
                                selected
                                  ? "border-[#1D4ED8] bg-sky-50/90 text-[#0B2545] ring-1 ring-[#1D4ED8]/40 shadow-2xs"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-slate-50"
                              }`}
                            >
                              <span className="text-xs font-semibold leading-tight">
                                {dur.duration_label}
                              </span>
                              <span
                                className={`mt-0.5 text-xs font-extrabold tabular-nums ${
                                  selected ? "text-[#1D4ED8]" : "text-slate-600"
                                }`}
                              >
                                {formatINR(dur.fee)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="pt-4 border-t border-slate-100 bg-slate-50/40 flex flex-col gap-2">
                  {activeEnrollment ? (
                    <Button asChild variant="secondary" className="w-full">
                      <Link href="/dashboard">
                        {activeEnrollment.status === "approved"
                          ? "Enrolled (Approved) – Open Workspace"
                          : "Enrollment Pending – View UPI Status"}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="primary"
                      className="w-full"
                      disabled={enrollingId === program.id || !activeDur}
                      onClick={() => handleEnroll(program)}
                    >
                      {enrollingId === program.id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Submitting Request...
                        </>
                      ) : userRole === "intern" ? (
                        <>
                          Enroll Now ({activeDur ? formatINR(activeDur.fee) : ""})
                          <ArrowRight className="h-4 w-4" />
                        </>
                      ) : (
                        <>
                          Login to Enroll (
                          {activeDur ? formatINR(activeDur.fee) : ""})
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  )}
                  {!userRole && (
                    <p className="text-[11px] text-slate-500 text-center">
                      New student?{" "}
                      <Link
                        href="/register"
                        className="text-[#1D4ED8] font-semibold hover:underline"
                      >
                        Register as Intern
                      </Link>
                    </p>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Payment Modal after Enrollment Creation */}
      <Dialog
        open={Boolean(createdEnrollment)}
        onOpenChange={(open) => {
          if (!open) setCreatedEnrollment(null);
        }}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Enrollment Request Submitted
            </DialogTitle>
            <DialogDescription>
              Your enrollment request has been saved as{" "}
              <strong>Pending Verification</strong>. Complete the UPI payment
              below and submit your payment screenshot via the Google Form.
            </DialogDescription>
          </DialogHeader>

          {createdEnrollment && (
            <div className="space-y-4">
              <UpiPaymentPanel
                programTitle={createdEnrollment.programTitle}
                durationLabel={createdEnrollment.durationLabel}
                feeAmount={createdEnrollment.feeAmount}
                upiQrUrl={upiQrUrl}
                upiId={upiId}
                upiInstructions={upiInstructions}
                googleFormUrl={googleFormUrl}
              />
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                <Button
                  variant="outline"
                  onClick={() => setCreatedEnrollment(null)}
                >
                  Close
                </Button>
                <Button asChild variant="primary">
                  <Link href="/dashboard">Go to Intern Workspace</Link>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
