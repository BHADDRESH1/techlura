import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Cpu,
  Globe,
  Layers,
  Megaphone,
  Server,
  ShoppingBag,
  Sparkles,
  Wrench,
} from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { COMPANY_INFO } from "@/lib/constants/company";

export const metadata = {
  title: "Technology Services",
};

const serviceIcons = [
  Globe,
  Code2,
  Layers,
  Cpu,
  ShoppingBag,
  Server,
  Sparkles,
  Wrench,
];

export default function ServicesPage() {
  const { technologyServices } = COMPANY_INFO.divisions;

  return (
    <PublicShell>
      <section className="border-b border-sky-100 bg-gradient-to-b from-[#0B2545] to-[#13315C] py-16 text-white">
        <div className="techlura-container max-w-4xl">
          <Badge className="border-sky-400/30 bg-sky-500/20 text-sky-200">
            {technologyServices.code}
          </Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            {technologyServices.title}
          </h1>
          <p className="mt-4 text-lg text-sky-100/90 leading-relaxed">
            {technologyServices.summary}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="primary" size="lg">
              <Link href="/contact?enquiry=technology_services">
                Discuss a Project
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/projects">View Projects</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Core IT Services */}
      <section className="py-16 bg-white">
        <div className="techlura-container">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl font-extrabold text-[#0B2545] sm:text-3xl">
              Software, Web &amp; AI Engineering Services
            </h2>
            <p className="mt-2 text-slate-600">
              Reliable, modern digital solutions tailored for startups, small
              businesses, and established organizations.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {technologyServices.services.map((service, idx) => {
              const Icon = serviceIcons[idx % serviceIcons.length];
              return (
                <Card
                  key={service}
                  className="hover:border-sky-300 hover:shadow-md transition-all"
                >
                  <CardHeader>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700 border border-sky-100 mb-2">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base leading-snug">
                      {service}
                    </CardTitle>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Digital Marketing & Brand Promotion */}
      <section className="py-14 bg-sky-50/60 border-y border-sky-100">
        <div className="techlura-container">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <Badge variant="default">Growth &amp; Promotion</Badge>
              <h2 className="mt-3 text-2xl font-extrabold text-[#0B2545] sm:text-3xl">
                {COMPANY_INFO.additionalActivities.digitalMarketing.title}
              </h2>
              <p className="mt-3 text-slate-600">
                Supporting businesses not only with software engineering, but
                also with structured digital visibility and promotion.
              </p>
            </div>
            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {COMPANY_INFO.additionalActivities.digitalMarketing.items.map(
                (item) => (
                  <Card key={item}>
                    <CardContent className="p-5 flex items-start gap-3">
                      <Megaphone className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
                      <span className="text-sm font-semibold text-[#0B2545]">
                        {item}
                      </span>
                    </CardContent>
                  </Card>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Business Segments Served */}
      <section className="py-16 bg-white">
        <div className="techlura-container">
          <h2 className="text-2xl font-extrabold text-[#0B2545] mb-8">
            Organizations We Partner With
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {COMPANY_INFO.whoWeServe.slice(0, 3).map((segment) => (
              <Card key={segment.title} className="bg-sky-50/40">
                <CardHeader>
                  <CardTitle>{segment.title}</CardTitle>
                  <CardDescription>{segment.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
