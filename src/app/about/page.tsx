import React from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  FileText,
  MapPin,
  ShieldCheck,
  Target,
  Eye,
  Users,
} from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { COMPANY_INFO } from "@/lib/constants/company";
import { getCompanySettings, getPublicAssetUrl } from "@/lib/data/public";

export const metadata = {
  title: "About Us",
};

export default async function AboutPage() {
  const settings = await getCompanySettings();
  const udyamUrl = getPublicAssetUrl(settings.udyam_certificate_path);
  const profilePdfUrl = getPublicAssetUrl(settings.company_profile_pdf_path);
  const additionalCertUrls = (settings.company_certificates_paths || [])
    .map((path, index) => ({
      name: `Company Document ${index + 1}`,
      url: getPublicAssetUrl(path),
    }))
    .filter((item): item is { name: string; url: string } => Boolean(item.url));

  return (
    <PublicShell>
      {/* Header */}
      <section className="border-b border-sky-100 bg-gradient-to-b from-sky-50/80 to-white py-14 sm:py-18">
        <div className="techlura-container max-w-4xl">
          <Badge variant="default">About TECHLURA</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-5xl">
            {COMPANY_INFO.brandStatement}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            {COMPANY_INFO.tagline} &mdash; {COMPANY_INFO.industry}
          </p>
        </div>
      </section>

      {/* Narrative & Quick Profile */}
      <section className="py-14 lg:py-18">
        <div className="techlura-container grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5 text-slate-700 leading-relaxed">
            <h2 className="text-2xl font-bold text-[#0B2545]">Who We Are</h2>
            {COMPANY_INFO.aboutParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div className="lg:col-span-5">
            <Card className="bg-sky-50/50 border-sky-200">
              <CardHeader>
                <CardTitle>Company Snapshot</CardTitle>
                <CardDescription>
                  Confirmed official company profile
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Building2 className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#0B2545]">Company Name</p>
                    <p className="text-slate-600">{COMPANY_INFO.name}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#0B2545]">Founder &amp; Team</p>
                    <p className="text-slate-600">
                      {COMPANY_INFO.founder.name} &bull; {COMPANY_INFO.teamSize}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#0B2545]">Headquarters</p>
                    <p className="text-slate-600">{COMPANY_INFO.headquarters}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#0B2545]">Registration</p>
                    <p className="text-slate-600">
                      {COMPANY_INFO.registration} &bull;{" "}
                      <span className="font-mono text-xs">
                        {COMPANY_INFO.udyamNumber}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t border-sky-200">
                  <p className="font-semibold text-[#0B2545]">Business Model</p>
                  <p className="text-slate-600">{COMPANY_INFO.businessModel}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="py-14 bg-sky-50/60 border-y border-sky-100">
        <div className="techlura-container space-y-12">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2 text-sky-700">
                  <Target className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Mission
                  </span>
                </div>
                <CardTitle>Company Mission</CardTitle>
              </CardHeader>
              <CardContent className="text-slate-600 leading-relaxed">
                {COMPANY_INFO.mission}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2 text-sky-700">
                  <Eye className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Vision
                  </span>
                </div>
                <CardTitle>Company Vision</CardTitle>
              </CardHeader>
              <CardContent className="text-slate-600 leading-relaxed">
                {COMPANY_INFO.vision}
              </CardContent>
            </Card>
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-[#0B2545] mb-6">
              Company Values
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {COMPANY_INFO.values.map((val) => (
                <Card key={val.title}>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-sky-600" />
                      {val.title}
                    </CardTitle>
                    <CardDescription>{val.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Official Company Documents */}
      <section className="py-14">
        <div className="techlura-container max-w-4xl">
          <h2 className="text-2xl font-extrabold text-[#0B2545] mb-2">
            Official Company Registration &amp; Documents
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Only verified company documents uploaded directly by the Techlura
            administrator are displayed here.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-sky-600" />
                  Udyam / MSME Registration
                </CardTitle>
                <CardDescription>
                  {COMPANY_INFO.registration} ({COMPANY_INFO.udyamNumber}) &bull;
                  Micro Enterprise (Software Development)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {udyamUrl ? (
                  <Button asChild variant="secondary" size="sm">
                    <a href={udyamUrl} target="_blank" rel="noopener noreferrer">
                      View Document
                    </a>
                  </Button>
                ) : (
                  <p className="text-xs text-slate-500 rounded-lg border border-dashed border-sky-200 bg-sky-50/40 p-3">
                    Document placeholder — administrator can upload the official
                    Udyam/MSME registration file from Company Profile Management.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4 text-sky-600" />
                  Company Profile Document
                </CardTitle>
                <CardDescription>
                  Official overview &amp; capabilities brochure
                </CardDescription>
              </CardHeader>
              <CardContent>
                {profilePdfUrl ? (
                  <Button asChild variant="secondary" size="sm">
                    <a
                      href={profilePdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Download Profile PDF
                    </a>
                  </Button>
                ) : (
                  <p className="text-xs text-slate-500 rounded-lg border border-dashed border-sky-200 bg-sky-50/40 p-3">
                    Document placeholder — administrator can upload the official
                    Company Profile PDF from Company Profile Management.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {additionalCertUrls.length > 0 && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {additionalCertUrls.map((doc) => (
                <Card key={doc.url}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#0B2545]">
                      {doc.name}
                    </span>
                    <Button asChild size="sm" variant="outline">
                      <a href={doc.url} target="_blank" rel="noopener noreferrer">
                        Open
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/services">Explore Technology Services</Link>
            </Button>
            <Button asChild variant="primary">
              <Link href="/internships">Explore Internship Programs</Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
