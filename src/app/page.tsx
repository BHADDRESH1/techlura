import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  Code2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  MapPin,
  Layers,
  Target,
  Eye,
  Compass,
  FileCheck2,
  Megaphone,
  CalendarDays,
} from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { COMPANY_INFO } from "@/lib/constants/company";
import {
  getCompanySettings,
  getPublicAssetUrl,
  getPublishedPrograms,
} from "@/lib/data/public";
import { formatINR } from "@/lib/utils";

export default async function HomePage() {
  const [settings, programs] = await Promise.all([
    getCompanySettings(),
    getPublishedPrograms(),
  ]);

  const founderPhotoUrl = getPublicAssetUrl(settings.founder_photo_path);
  const udyamUrl = getPublicAssetUrl(settings.udyam_certificate_path);
  const companyProfilePdfUrl = getPublicAssetUrl(settings.company_profile_pdf_path);

  return (
    <PublicShell>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-[#F4F8FC] via-white to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 saas-grid-bg opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,_rgba(14,165,233,0.16),_transparent_70%)]"
        />
        <div className="techlura-container relative py-16 sm:py-22 lg:py-26">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex flex-wrap items-center justify-center gap-2">
              <Badge variant="default" className="px-3 py-1 text-xs shadow-2xs">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" />
                {COMPANY_INFO.registration}
              </Badge>
              <Badge variant="cyan" className="px-3 py-1 text-xs shadow-2xs">
                <MapPin className="h-3.5 w-3.5 text-cyan-700" />
                {COMPANY_INFO.headquarters}
              </Badge>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#0B2545] sm:text-5xl lg:text-6xl">
              {COMPANY_INFO.name}
            </h1>
            <p className="mt-4 text-lg font-bold tracking-wide text-[#1D4ED8] sm:text-xl">
              {COMPANY_INFO.tagline}
            </p>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600 sm:text-xl leading-relaxed">
              {COMPANY_INFO.brandStatement}
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/services">
                  Explore Our Services
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              >
                <Link href="/internships">
                  Explore Internship Programs
                  <GraduationCap className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            {/* Key Confirmed Facts Bar */}
            <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4 rounded-2xl border border-slate-200/90 bg-white/95 p-5 sm:p-6 shadow-[0_8px_30px_-14px_rgba(11,37,69,0.12)] backdrop-blur-xs text-left">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
                  Industry
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0B2545]">
                  IT &amp; Digital Services
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
                  Business Model
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0B2545]">
                  {COMPANY_INFO.businessModel}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
                  Team Size
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0B2545]">
                  {COMPANY_INFO.teamSize}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
                  Registration
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0B2545]">
                  {COMPANY_INFO.registration}
                </p>
                <p className="text-[11px] font-mono text-slate-600">
                  {COMPANY_INFO.udyamNumber}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Company Introduction */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="techlura-container">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-4">
              <Badge variant="sky">About TECHLURA</Badge>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-4xl">
                Connecting Technology, Creativity &amp; Practical Learning
              </h2>
              <p className="text-sm font-medium text-sky-700">
                Headquartered in {COMPANY_INFO.headquarters}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Button asChild variant="outline">
                  <Link href="/about">Read Full Company Story</Link>
                </Button>
                {companyProfilePdfUrl && (
                  <Button asChild variant="secondary">
                    <a
                      href={companyProfilePdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Company Profile PDF
                    </a>
                  </Button>
                )}
              </div>
            </div>
            <div className="lg:col-span-7 space-y-4 text-slate-600 leading-relaxed">
              {COMPANY_INFO.aboutParagraphs.map((para, idx) => (
                <p key={idx} className="text-base">
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Two Core Business Divisions */}
      <section className="py-16 lg:py-20 bg-sky-50/60 border-y border-sky-100">
        <div className="techlura-container">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <Badge variant="default">Our Structure</Badge>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-4xl">
              Two Core Business Divisions
            </h2>
            <p className="mt-3 text-slate-600">
              Delivering software and AI solutions for organizations while
              equipping students with practical engineering skills.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Division 01 */}
            <Card className="border-sky-200 bg-white shadow-sm flex flex-col">
              <CardHeader className="border-b border-sky-50 bg-gradient-to-r from-[#0B2545] to-[#13315C] text-white rounded-t-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-sky-300">
                    {COMPANY_INFO.divisions.technologyServices.code}
                  </span>
                  <Code2 className="h-5 w-5 text-sky-300" />
                </div>
                <CardTitle className="text-white text-xl pt-2">
                  {COMPANY_INFO.divisions.technologyServices.title}
                </CardTitle>
                <CardDescription className="text-sky-100/90">
                  {COMPANY_INFO.divisions.technologyServices.summary}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 flex-1 flex flex-col justify-between gap-6">
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {COMPANY_INFO.divisions.technologyServices.services.map(
                    (service) => (
                      <li
                        key={service}
                        className="flex items-start gap-2 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                        <span>{service}</span>
                      </li>
                    )
                  )}
                </ul>
                <div className="pt-2">
                  <Button asChild className="w-full sm:w-auto">
                    <Link href="/services">
                      Explore Technology Services
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Division 02 */}
            <Card className="border-sky-200 bg-white shadow-sm flex flex-col">
              <CardHeader className="border-b border-sky-100 bg-gradient-to-r from-sky-700 to-sky-600 text-white rounded-t-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-sky-100">
                    {COMPANY_INFO.divisions.learningAndDevelopment.code}
                  </span>
                  <GraduationCap className="h-5 w-5 text-sky-100" />
                </div>
                <CardTitle className="text-white text-xl pt-2">
                  {COMPANY_INFO.divisions.learningAndDevelopment.title}
                </CardTitle>
                <CardDescription className="text-sky-50/95">
                  {COMPANY_INFO.divisions.learningAndDevelopment.summary}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 flex-1 flex flex-col justify-between gap-6">
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {COMPANY_INFO.divisions.learningAndDevelopment.programs.map(
                    (item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    )
                  )}
                </ul>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Button asChild variant="primary">
                    <Link href="/internships">
                      View Internship Programs
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/learning">Learning &amp; Development</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Business Activities */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Card className="bg-white">
              <CardHeader>
                <div className="flex items-center gap-2 text-sky-700">
                  <Megaphone className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Additional Activity
                  </span>
                </div>
                <CardTitle>
                  {COMPANY_INFO.additionalActivities.digitalMarketing.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {COMPANY_INFO.additionalActivities.digitalMarketing.items.map(
                    (item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-sm text-slate-700"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                        <span>{item}</span>
                      </li>
                    )
                  )}
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardHeader>
                <div className="flex items-center gap-2 text-sky-700">
                  <CalendarDays className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Additional Activity
                  </span>
                </div>
                <CardTitle>
                  {COMPANY_INFO.additionalActivities.eventsCommunity.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {COMPANY_INFO.additionalActivities.eventsCommunity.items.map(
                    (item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-sm text-slate-700"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                        <span>{item}</span>
                      </li>
                    )
                  )}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Internship Programs Preview */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="techlura-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <Badge variant="sky">Techlura Learning &amp; Development</Badge>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B2545]">
                Practical Internship Programs
              </h2>
              <p className="mt-2 max-w-2xl text-slate-600">
                Project-focused internships designed to help students build
                real-world technical skills, submit practical deliverables, and
                earn verified completion certificates.
              </p>
            </div>
            <Button asChild variant="primary">
              <Link href="/internships">
                All Programs &amp; Enroll
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {programs.slice(0, 6).map((prog) => {
              const lowestFee =
                prog.durations && prog.durations.length > 0
                  ? Math.min(...prog.durations.map((d) => d.fee))
                  : 999;
              return (
                <Card
                  key={prog.id}
                  className="flex flex-col justify-between hover:border-sky-300 hover:shadow-md transition-all"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default">{prog.domain}</Badge>
                      <span className="text-xs font-bold text-sky-700">
                        From {formatINR(lowestFee)}
                      </span>
                    </div>
                    <CardTitle className="pt-2">{prog.title}</CardTitle>
                    <CardDescription>{prog.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {prog.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-medium text-[#0B2545] border border-sky-100"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    <Button asChild variant="outline" className="w-full">
                      <Link href={`/internships?program=${prog.slug}`}>
                        Select Duration &amp; Enroll
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mission & Vision + Values */}
      <section className="py-16 lg:py-20 bg-[#0B2545] text-white">
        <div className="techlura-container">
          <div className="grid gap-8 lg:grid-cols-2 mb-14">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-8">
              <div className="flex items-center gap-3 text-sky-300 mb-3">
                <Target className="h-6 w-6" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Company Mission
                </span>
              </div>
              <p className="text-lg leading-relaxed text-sky-50">
                {COMPANY_INFO.mission}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 p-8">
              <div className="flex items-center gap-3 text-sky-300 mb-3">
                <Eye className="h-6 w-6" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Company Vision
                </span>
              </div>
              <p className="text-lg leading-relaxed text-sky-50">
                {COMPANY_INFO.vision}
              </p>
            </div>
          </div>

          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-300">
              Our Principles
            </span>
            <h2 className="mt-2 text-3xl font-extrabold">Company Values</h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {COMPANY_INFO.values.map((val) => (
              <div
                key={val.title}
                className="rounded-xl border border-white/10 bg-white/5 p-5"
              >
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Compass className="h-4 w-4 text-sky-400" />
                  {val.title}
                </h3>
                <p className="mt-2 text-sm text-sky-100/85">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="techlura-container">
          <div className="mx-auto max-w-2xl text-center mb-10">
            <Badge variant="default">Who We Serve</Badge>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0B2545]">
              Supporting Businesses, Institutions &amp; Talent
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {COMPANY_INFO.whoWeServe.map((item) => (
              <Card key={item.title} className="bg-sky-50/40">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Layers className="h-4 w-4 text-sky-600" />
                    {item.title}
                  </CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Founder, Team & Registration */}
      <section className="py-16 lg:py-20 bg-sky-50/70 border-t border-sky-100">
        <div className="techlura-container">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Founder Card */}
            <Card className="lg:col-span-6 bg-white">
              <CardHeader>
                <Badge variant="sky" className="w-fit">
                  Company Leadership
                </Badge>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row gap-6 items-start">
                {founderPhotoUrl ? (
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-sky-200 bg-sky-50">
                    <Image
                      src={founderPhotoUrl}
                      alt={COMPANY_INFO.founder.name}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-sky-200 bg-sky-50 text-[#0B2545] text-2xl font-extrabold">
                    KP
                  </div>
                )}
                <div className="space-y-2">
                  <h3 className="text-xl font-extrabold text-[#0B2545]">
                    {COMPANY_INFO.founder.name}
                  </h3>
                  <p className="text-sm font-semibold text-sky-700">
                    {COMPANY_INFO.founder.title}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {COMPANY_INFO.founder.bio}
                  </p>
                  <div className="pt-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href="/team">Team Overview (12 Members)</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Registration & Certification + Contact */}
            <div className="lg:col-span-6 grid gap-6">
              <Card className="bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="default">Registration &amp; Compliance</Badge>
                    <FileCheck2 className="h-5 w-5 text-sky-600" />
                  </div>
                  <CardTitle className="pt-1">
                    {COMPANY_INFO.registration} ({COMPANY_INFO.udyamNumber})
                  </CardTitle>
                  <CardDescription>
                    Registered in {COMPANY_INFO.headquarters} under{" "}
                    {COMPANY_INFO.industry}.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-3">
                  {udyamUrl ? (
                    <Button asChild variant="secondary" size="sm">
                      <a
                        href={udyamUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Udyam Certificate
                      </a>
                    </Button>
                  ) : (
                    <span className="text-xs text-slate-500">
                      Official Udyam/MSME document will appear once uploaded by
                      admin.
                    </span>
                  )}
                  {companyProfilePdfUrl && (
                    <Button asChild variant="outline" size="sm">
                      <a
                        href={companyProfilePdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Company Profile PDF
                      </a>
                    </Button>
                  )}
                  <Button asChild variant="outline" size="sm">
                    <Link href="/verify">Verify Intern Certificate</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-[#0B2545] text-white border-[#0B2545]">
                <CardHeader>
                  <div className="flex items-center gap-2 text-sky-300 text-xs font-bold uppercase tracking-wider">
                    <Building2 className="h-4 w-4" />
                    Work With Us
                  </div>
                  <CardTitle className="text-white">
                    Start a Technology Project or Join an Internship
                  </CardTitle>
                  <CardDescription className="text-sky-100/85">
                    Reach out for software development, AI integration, digital
                    promotion, workshops, or internship queries.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3">
                  <Button asChild variant="primary">
                    <Link href="/contact">Contact TECHLURA</Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="border-white/20 bg-white/10 text-white hover:bg-white/20"
                  >
                    <Link href="/register">Register as Intern</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
