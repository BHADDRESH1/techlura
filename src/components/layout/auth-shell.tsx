import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { TechluraLogo } from "@/components/brand/techlura-logo";
import { COMPANY_INFO } from "@/lib/constants/company";
import { getCompanySettings, getPublicAssetUrl } from "@/lib/data/public";

interface AuthShellProps {
  children: React.ReactNode;
  badgeText?: string;
  headline: string;
  subheadline: string;
  mode?: "intern" | "admin";
  maxWidthClass?: string;
}

const HIGHLIGHTS_INTERN = [
  {
    icon: FileText,
    title: "Structured Tasks & Guidelines PDFs",
    text: "Unlock official project briefs and step-by-step guidelines once verified.",
  },
  {
    icon: CheckCircle2,
    title: "GitHub & LinkedIn Showcase",
    text: "Submit your code repository, project deliverables, and LinkedIn showcase.",
  },
  {
    icon: Award,
    title: "QR-Verifiable Certificates",
    text: "Earn signed completion certificates verifiable anytime on TECHLURA.",
  },
];

const HIGHLIGHTS_ADMIN = [
  {
    icon: ShieldCheck,
    title: "Role-Locked Operations",
    text: "Strict Supabase Row-Level Security and append-only administrative audit logs.",
  },
  {
    icon: CheckCircle2,
    title: "Enrollment & Review Queues",
    text: "Verify UPI payments, review GitHub repositories, and approve submissions.",
  },
  {
    icon: Award,
    title: "Guidelines & Certificate Engine",
    text: "Publish program guidelines PDFs and issue official QR-backed certificates.",
  },
];

export async function AuthShell({
  children,
  badgeText = "TECHLURA Learning & Development",
  headline,
  subheadline,
  mode = "intern",
  maxWidthClass = "max-w-md",
}: AuthShellProps) {
  const settings = await getCompanySettings();
  const logoUrl = getPublicAssetUrl(settings.company_logo_path);
  const highlights = mode === "admin" ? HIGHLIGHTS_ADMIN : HIGHLIGHTS_INTERN;

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F4F8FC]">
      {/* Left Brand Showcase (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 relative flex-col justify-between overflow-hidden bg-gradient-to-br from-[#06152E] via-[#0B2545] to-[#13315C] p-10 xl:p-12 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 saas-grid-bg opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <TechluraLogo logoUrl={logoUrl} variant="light" showTagline />
        </div>

        <div className="relative z-10 space-y-6 my-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
            <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
            {badgeText}
          </span>
          <div className="space-y-3">
            <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight">
              {headline}
            </h2>
            <p className="text-sm xl:text-base text-sky-100/80 leading-relaxed max-w-md">
              {subheadline}
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-400/15 border border-cyan-300/20 text-cyan-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-sky-100/75 leading-relaxed mt-0.5">
                      {item.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs text-sky-200/75">
          <span>{COMPANY_INFO.registration}</span>
          <span className="font-mono">{COMPANY_INFO.udyamNumber}</span>
        </div>
      </aside>

      {/* Right Focused Form Workspace */}
      <div className="lg:col-span-7 flex flex-col min-h-screen">
        <header className="flex items-center justify-between px-4 sm:px-8 h-16 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
          <div className="lg:hidden">
            <TechluraLogo logoUrl={logoUrl} />
          </div>
          <div className="hidden lg:block text-xs font-medium text-slate-500">
            {COMPANY_INFO.name} &bull; {COMPANY_INFO.headquarters}
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/internships"
              className="hidden sm:inline-flex text-xs font-semibold text-slate-600 hover:text-[#0B2545] transition-colors"
            >
              Programs
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2545] shadow-2xs hover:bg-sky-50 hover:border-sky-300 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Website
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-10 sm:px-8">
          <div className={`w-full ${maxWidthClass} animate-fade-up`}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
