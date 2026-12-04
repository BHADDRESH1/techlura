import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, ShieldCheck, Users } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { COMPANY_INFO } from "@/lib/constants/company";
import { getCompanySettings, getPublicAssetUrl } from "@/lib/data/public";

export const metadata = {
  title: "Our Team",
};

export default async function TeamPage() {
  const settings = await getCompanySettings();
  const founderPhotoUrl = getPublicAssetUrl(settings.founder_photo_path);
  const teamPhotoUrls = (settings.team_photos_paths || [])
    .map((p) => getPublicAssetUrl(p))
    .filter((u): u is string => Boolean(u));

  return (
    <PublicShell>
      <section className="border-b border-sky-100 bg-gradient-to-b from-sky-50 to-white py-16">
        <div className="techlura-container max-w-4xl">
          <Badge variant="default">Leadership &amp; Team</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-5xl">
            People Driving TECHLURA
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            A dedicated {COMPANY_INFO.teamSize.toLowerCase()} team in{" "}
            {COMPANY_INFO.headquarters} combining engineering execution and
            student mentorship.
          </p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="techlura-container space-y-12">
          {/* Leadership */}
          <div>
            <h2 className="text-2xl font-extrabold text-[#0B2545] mb-6">
              Company Leadership
            </h2>
            <Card className="border-sky-200 max-w-3xl">
              <CardContent className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
                {founderPhotoUrl ? (
                  <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-2xl border border-sky-200 bg-sky-50">
                    <Image
                      src={founderPhotoUrl}
                      alt={COMPANY_INFO.founder.name}
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-2xl border border-sky-200 bg-sky-50 text-[#0B2545] text-3xl font-extrabold">
                    KP
                  </div>
                )}
                <div className="space-y-2.5">
                  <Badge variant="sky">{COMPANY_INFO.founder.title}</Badge>
                  <h3 className="text-2xl font-extrabold text-[#0B2545]">
                    {COMPANY_INFO.founder.name}
                  </h3>
                  <p className="text-slate-600 leading-relaxed">
                    {COMPANY_INFO.founder.bio}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-sky-600" />
                      {COMPANY_INFO.headquarters}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-sky-600" />
                      {COMPANY_INFO.registration}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Team Overview */}
          <div>
            <h2 className="text-2xl font-extrabold text-[#0B2545] mb-4">
              Team Overview ({COMPANY_INFO.teamSize})
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="bg-sky-50/40">
                <CardHeader>
                  <div className="flex items-center gap-2 text-sky-700 mb-1">
                    <Users className="h-5 w-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Organization Structure
                    </span>
                  </div>
                  <CardTitle>Multidisciplinary Team of 12 Members</CardTitle>
                  <CardDescription>
                    Our team collaborates across software engineering, AI
                    initiatives, UI/UX design, digital promotion, and
                    structured internship mentorship.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Team Photographs &amp; Gallery
                  </CardTitle>
                  <CardDescription>
                    Official team photographs uploaded by the TECHLURA
                    administrator.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {teamPhotoUrls.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                      {teamPhotoUrls.map((url, idx) => (
                        <div
                          key={url}
                          className="relative h-32 w-full overflow-hidden rounded-lg border border-sky-100 bg-sky-50"
                        >
                          <Image
                            src={url}
                            alt={`TECHLURA team ${idx + 1}`}
                            fill
                            sizes="(max-width: 768px) 50vw, 240px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 rounded-lg border border-dashed border-sky-200 bg-sky-50/40 p-4">
                      Team photo placeholder — administrator can upload official
                      team photographs from Company Profile Management.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          <div>
            <Button asChild>
              <Link href="/contact">Connect With TECHLURA</Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
