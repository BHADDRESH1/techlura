import React from "react";
import Link from "next/link";
import { ShieldCheck, CheckCircle2, FileText } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { ProgramsCatalog } from "@/components/internships/programs-catalog";
import { SupabaseConfigAlert } from "@/components/ui/supabase-config-alert";
import { getCurrentSession } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  getCompanySettings,
  getProgramThumbnailUrl,
  getPublicAssetUrl,
  getPublishedPrograms,
} from "@/lib/data/public";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import type { Enrollment } from "@/lib/types/database";

export const metadata = {
  title: "Internship Programs",
};

export default async function InternshipsPage({
  searchParams,
}: {
  searchParams: Promise<{ program?: string }>;
}) {
  const params = await searchParams;
  const [session, settings, programs, supabase] = await Promise.all([
    getCurrentSession(),
    getCompanySettings(),
    getPublishedPrograms(),
    createClient(),
  ]);

  let existingEnrollments: Pick<Enrollment, "program_id" | "status">[] = [];
  if (supabase && session?.profile?.role === "intern") {
    const { data } = await supabase
      .from("enrollments")
      .select("program_id, status")
      .eq("intern_id", session.userId);
    existingEnrollments =
      (data as Pick<Enrollment, "program_id" | "status">[] | null) ?? [];
  }

  const { isConfigured, missing } = getSupabasePublicEnv();

  const thumbnailUrls: Record<string, string | null> = {};
  for (const p of programs) {
    thumbnailUrls[p.id] = getProgramThumbnailUrl(p.thumbnail_path, p.slug);
  }

  return (
    <PublicShell>
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-[#06152E] via-[#0B2545] to-[#13315C] py-14 sm:py-20 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 saas-grid-bg opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl"
        />

        <div className="techlura-container relative z-10">
          <div className="max-w-3xl">
            <Badge className="bg-cyan-400/15 text-cyan-200 border-cyan-400/30">
              Techlura Learning &amp; Development
            </Badge>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Internship Programs
            </h1>
            <p className="mt-4 text-base sm:text-lg text-sky-100/85 leading-relaxed">
              Practical, project-based internships focused on real-world skills
              and portfolio deliverables. Choose a track, select your duration,
              complete UPI payment verification, and build with structured
              guidelines.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3 max-w-4xl text-xs font-medium">
            <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-xs text-sky-50">
              <FileText className="h-4 w-4 text-cyan-300 shrink-0" />
              <span>Task PDFs &amp; Guidelines unlocked upon approval</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-xs text-sky-50">
              <ShieldCheck className="h-4 w-4 text-cyan-300 shrink-0" />
              <span>Manual payment verification via UPI &amp; Google Form</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-xs text-sky-50">
              <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
              <span>
                Admin-issued,{" "}
                <Link
                  href="/verify"
                  className="text-cyan-200 font-semibold underline underline-offset-2 hover:text-white"
                >
                  QR-verifiable certificates
                </Link>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-[#F4F8FC]">
        <div className="techlura-container">
          <SupabaseConfigAlert missingVars={missing} />
          <ProgramsCatalog
            programs={programs}
            thumbnailUrls={thumbnailUrls}
            userRole={session?.profile?.role ?? null}
            upiQrUrl={getPublicAssetUrl(settings.upi_qr_path)}
            upiId={settings.upi_id}
            upiInstructions={settings.upi_instructions}
            googleFormUrl={settings.google_form_url}
            preselectedSlug={params.program ?? null}
            supabaseConfigured={isConfigured}
            existingEnrollments={existingEnrollments}
          />
        </div>
      </section>
    </PublicShell>
  );
}
