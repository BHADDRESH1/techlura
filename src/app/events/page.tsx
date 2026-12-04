import React from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Sparkles, Users } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { COMPANY_INFO } from "@/lib/constants/company";
import { getWebsiteContentMap } from "@/lib/data/public";

export const metadata = {
  title: "Events",
};

interface EventEntry {
  title: string;
  date?: string;
  location?: string;
  description: string;
}

export default async function EventsPage() {
  const contentMap = await getWebsiteContentMap();
  const eventsSection = contentMap["events_showcase"];
  const rawEntries = (eventsSection?.metadata?.entries as EventEntry[] | undefined) ?? [];

  return (
    <PublicShell>
      <section className="border-b border-sky-100 bg-gradient-to-b from-sky-50 to-white py-16">
        <div className="techlura-container max-w-4xl">
          <Badge variant="default">Community &amp; Outreach</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-5xl">
            {eventsSection?.title || COMPANY_INFO.additionalActivities.eventsCommunity.title}
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            {eventsSection?.subtitle ||
              "Technical workshops, hackathons, college events, and student engagement initiatives by TECHLURA."}
          </p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="techlura-container space-y-12">
          {/* Event Capabilities */}
          <div>
            <h2 className="text-2xl font-extrabold text-[#0B2545] mb-6">
              How We Engage With Colleges &amp; Communities
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {COMPANY_INFO.additionalActivities.eventsCommunity.items.map(
                (item) => (
                  <Card key={item} className="bg-sky-50/40">
                    <CardHeader>
                      <div className="flex items-center gap-2 text-sky-700 mb-1">
                        <Sparkles className="h-4 w-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Program Area
                        </span>
                      </div>
                      <CardTitle className="text-base">{item}</CardTitle>
                    </CardHeader>
                  </Card>
                )
              )}
            </div>
          </div>

          {/* Admin-Managed Verified Events */}
          <div>
            <h2 className="text-2xl font-extrabold text-[#0B2545] mb-4">
              Events &amp; Institutional Collaborations
            </h2>
            {rawEntries.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {rawEntries.map((ev, idx) => (
                  <Card key={idx}>
                    <CardHeader>
                      <div className="flex items-center gap-2 text-xs text-sky-700 font-semibold">
                        <CalendarDays className="h-4 w-4" />
                        <span>{ev.date || "Scheduled"}</span>
                        {ev.location ? <span>&bull; {ev.location}</span> : null}
                      </div>
                      <CardTitle className="pt-1">{ev.title}</CardTitle>
                      <CardDescription>{ev.description}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed border-sky-200 bg-sky-50/40">
                <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#0B2545]">
                      No verified events or collaborations published yet
                    </p>
                    <p className="text-sm text-slate-600">
                      Specific institutional collaborations, college events, and
                      workshops will appear here once added and verified by the
                      TECHLURA administrator.
                    </p>
                  </div>
                  <Button asChild variant="primary" className="shrink-0">
                    <Link href="/contact?enquiry=events_workshop">
                      Invite TECHLURA
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="rounded-2xl bg-[#0B2545] p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-sky-300 text-xs font-bold uppercase tracking-wider">
                <Users className="h-4 w-4" />
                Educational Institutions
              </div>
              <h3 className="text-xl font-bold">
                Looking to host a technical workshop or hackathon?
              </h3>
              <p className="text-sm text-sky-100/85">
                Connect with TECHLURA to plan hands-on workshops, technical
                sessions, or student innovation events.
              </p>
            </div>
            <Button asChild variant="primary" size="lg">
              <Link href="/contact?enquiry=events_workshop">
                Send Event Enquiry
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
