import React from "react";
import Link from "next/link";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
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
      <section className="border-b border-sky-100 bg-gradient-to-b from-sky-50 to-white py-14 sm:py-16">
        <div className="techlura-container">
          <div className="max-w-3xl">
            <Badge variant="sky">Techlura Learning &amp; Development</Badge>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-5xl">
              Internship Programs
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              Practical, project-based internships focused on real-world skills
              and deliverables. Choose your program, select a duration, complete
              UPI payment verification, and build with guidance.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3 max-w-4xl text-xs font-medium text-slate-700">
            <div className="flex items-center gap-2 rounded-lg border border-sky-100 bg-white px-3.5 py-2.5">
              <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />
              <span>Project task PDFs unlocked upon verification</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-sky-100 bg-white px-3.5 py-2.5">
              <ShieldCheck className="h-4 w-4 text-sky-600 shrink-0" />
              <span>Manual payment verification via UPI &amp; Google Form</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-sky-100 bg-white px-3.5 py-2.5">
              <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />
              <span>
                Admin-issued,{" "}
                <Link href="/verify" className="text-sky-700 underline">
                  publicly verifiable certificates
                </Link>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 bg-white">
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
