import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
} from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { COMPANY_INFO } from "@/lib/constants/company";

export const metadata = {
  title: "Learning & Development",
};

const workflowSteps = [
  {
    step: "01",
    title: "Register & Select Program",
    desc: "Create your intern account, explore domains, and pick your preferred duration (15 Days, 1 Month, or 2 Months).",
  },
  {
    step: "02",
    title: "Complete Payment & Verification",
    desc: "Pay via the official Techlura UPI QR code, submit payment details in the verification Google Form, and await manual admin approval.",
  },
  {
    step: "03",
    title: "Access Task Brief & Build",
    desc: "Once approved, download your assigned project task PDF from your Intern Dashboard and build practical deliverables.",
  },
  {
    step: "04",
    title: "Review & Verified Certificate",
    desc: "Upload your completed work for admin review. Upon approval, receive an official verifiable Techlura certificate.",
  },
];

export default function LearningPage() {
  const { learningAndDevelopment } = COMPANY_INFO.divisions;

  return (
    <PublicShell>
      <section className="border-b border-sky-100 bg-gradient-to-b from-sky-50 to-white py-16">
        <div className="techlura-container max-w-4xl">
          <Badge variant="sky">{learningAndDevelopment.code}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-5xl">
            {learningAndDevelopment.title}
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            {learningAndDevelopment.summary}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="primary" size="lg">
              <Link href="/internships">
                Explore Internship Programs
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/register">Register as Intern</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Core Focus Areas */}
      <section className="py-16 bg-white">
        <div className="techlura-container">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl font-extrabold text-[#0B2545] sm:text-3xl">
              Programs &amp; Skill Tracks
            </h2>
            <p className="mt-2 text-slate-600">
              Structured around practical project execution, task deliverables,
              and constructive mentor feedback rather than passive video lessons.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {learningAndDevelopment.programs.map((program) => (
              <Card key={program} className="bg-sky-50/40">
                <CardContent className="p-5 flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-sky-600 shrink-0" />
                  <span className="font-semibold text-sm text-[#0B2545]">
                    {program}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-sky-50/60 border-y border-sky-100">
        <div className="techlura-container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="default">Structured Workflow</Badge>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0B2545]">
              How Techlura Internships Work
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map((item) => (
              <Card key={item.step} className="bg-white">
                <CardHeader>
                  <span className="text-xs font-extrabold text-sky-600 tracking-widest">
                    STEP {item.step}
                  </span>
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Who benefits */}
      <section className="py-16 bg-white">
        <div className="techlura-container">
          <div className="grid gap-6 md:grid-cols-3">
            {COMPANY_INFO.whoWeServe.slice(3).map((segment, idx) => {
              const Icon =
                idx === 0
                  ? GraduationCap
                  : idx === 1
                    ? BookOpenCheck
                    : idx === 2
                      ? ClipboardCheck
                      : FileCheck2;
              return (
                <Card key={segment.title}>
                  <CardHeader>
                    <Icon className="h-5 w-5 text-sky-600 mb-2" />
                    <CardTitle>{segment.title}</CardTitle>
                    <CardDescription>{segment.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
