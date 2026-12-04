import React from "react";
import { Building2, Mail, MapPin, Phone, ShieldCheck, User } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ContactForm } from "@/components/contact/contact-form";
import { SupabaseConfigAlert } from "@/components/ui/supabase-config-alert";
import { COMPANY_INFO } from "@/lib/constants/company";
import { getCompanySettings } from "@/lib/data/public";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export const metadata = {
  title: "Contact Us",
};

const allowedEnquiryTypes = new Set([
  "technology_services",
  "internship_learning",
  "events_workshop",
  "digital_marketing",
  "general",
]);

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ enquiry?: string }>;
}) {
  const params = await searchParams;
  const settings = await getCompanySettings();
  const { missing } = getSupabasePublicEnv();

  const defaultEnquiry = allowedEnquiryTypes.has(params.enquiry || "")
    ? (params.enquiry as
        | "technology_services"
        | "internship_learning"
        | "events_workshop"
        | "digital_marketing"
        | "general")
    : "general";

  const socialEntries = Object.entries(settings.social_links || {}).filter(
    ([, url]) => Boolean(url && url.trim().length > 0)
  );

  return (
    <PublicShell>
      <section className="border-b border-sky-100 bg-gradient-to-b from-sky-50 to-white py-16">
        <div className="techlura-container max-w-4xl">
          <Badge variant="default">Contact TECHLURA</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-5xl">
            Get in Touch With Us
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            Reach out for technology services, software projects, workshops,
            or internship enquiries.
          </p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="techlura-container grid gap-10 lg:grid-cols-12">
          {/* Confirmed Company Information */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-sky-50/50 border-sky-200">
              <CardHeader>
                <CardTitle>Confirmed Company Details</CardTitle>
                <CardDescription>
                  Official TECHLURA organization information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Building2 className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#0B2545]">Company</p>
                    <p className="text-slate-700">{COMPANY_INFO.name}</p>
                    <p className="text-xs text-slate-500">{COMPANY_INFO.industry}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#0B2545]">Location</p>
                    <p className="text-slate-700">{COMPANY_INFO.headquarters}</p>
                    {settings.street_address && (
                      <p className="text-slate-600 mt-0.5">
                        {settings.street_address}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <User className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#0B2545]">Founder</p>
                    <p className="text-slate-700">{COMPANY_INFO.founder.name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#0B2545]">Registration</p>
                    <p className="text-slate-700">{COMPANY_INFO.registration}</p>
                  </div>
                </div>

                {/* Admin-configurable contact channels */}
                <div className="pt-3 border-t border-sky-200 space-y-3">
                  <div className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-[#0B2545]">
                        Official Email
                      </p>
                      {settings.contact_email ? (
                        <a
                          href={`mailto:${settings.contact_email}`}
                          className="text-sky-700 hover:underline"
                        >
                          {settings.contact_email}
                        </a>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Not configured yet (editable by admin in Settings).
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-sky-700 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-[#0B2545]">
                        Official Phone
                      </p>
                      {settings.contact_phone ? (
                        <p className="text-slate-700">{settings.contact_phone}</p>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Not configured yet (editable by admin in Settings).
                        </p>
                      )}
                    </div>
                  </div>

                  {socialEntries.length > 0 && (
                    <div className="pt-2">
                      <p className="font-semibold text-[#0B2545] mb-1.5">
                        Official Links
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {socialEntries.map(([label, url]) => (
                          <a
                            key={label}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-md border border-sky-200 bg-white px-2.5 py-1 text-xs font-medium text-sky-700 hover:bg-sky-50"
                          >
                            {label}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <Card>
              <CardHeader>
                <CardTitle>Send an Enquiry</CardTitle>
                <CardDescription>
                  Complete the form below and our team will review your message.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SupabaseConfigAlert missingVars={missing} />
                <ContactForm defaultEnquiryType={defaultEnquiry} />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
