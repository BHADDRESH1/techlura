import React from "react";
import Link from "next/link";
import { ArrowRight, Code2, Cpu, Database, Globe, Layers, Server } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getWebsiteContentMap } from "@/lib/data/public";

export const metadata = {
  title: "Projects",
};

interface ShowcaseEntry {
  title: string;
  category?: string;
  description: string;
  stack?: string[];
  link?: string;
}

const capabilityAreas = [
  {
    icon: Globe,
    title: "Web Applications & Platforms",
    desc: "Responsive, SEO-friendly company portals, SaaS interfaces, and multi-role web applications built with modern frameworks.",
  },
  {
    icon: Layers,
    title: "Custom Business Management Systems",
    desc: "Tailored internal operations tools, workflow portals, and role-based management dashboards.",
  },
  {
    icon: Cpu,
    title: "AI-Powered Integrations",
    desc: "Intelligent automation, LLM-assisted workflows, and data processing integrations.",
  },
  {
    icon: Server,
    title: "Backend & API Architecture",
    desc: "Secure REST/server endpoints, relational database schemas, authentication, and cloud storage integrations.",
  },
  {
    icon: Database,
    title: "E-Commerce & Digital Portals",
    desc: "Clean storefront architectures, product catalogs, and administrative management tools.",
  },
  {
    icon: Code2,
    title: "Practical Learning Deliverables",
    desc: "Structured technical project tracks delivered through Techlura Learning & Development.",
  },
];

export default async function ProjectsPage() {
  const contentMap = await getWebsiteContentMap();
  const projectsSection = contentMap["projects_showcase"];
  const rawEntries = (projectsSection?.metadata?.entries as ShowcaseEntry[] | undefined) ?? [];

  return (
    <PublicShell>
      <section className="border-b border-sky-100 bg-gradient-to-b from-sky-50 to-white py-16">
        <div className="techlura-container max-w-4xl">
          <Badge variant="default">Projects &amp; Engineering</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B2545] sm:text-5xl">
            {projectsSection?.title || "Digital Solutions & Engineering Capabilities"}
          </h1>
          <p className="mt-4 text-lg text-slate-600 leading-relaxed">
            {projectsSection?.subtitle ||
              "How TECHLURA builds reliable digital products for businesses and structured project tracks for emerging developers."}
          </p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="techlura-container space-y-12">
          {rawEntries.length > 0 ? (
            <div>
              <h2 className="text-2xl font-extrabold text-[#0B2545] mb-6">
                Published Projects
              </h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rawEntries.map((entry, idx) => (
                  <Card key={idx}>
                    <CardHeader>
                      {entry.category && (
                        <Badge variant="sky" className="w-fit">
                          {entry.category}
                        </Badge>
                      )}
                      <CardTitle className="pt-1">{entry.title}</CardTitle>
                      <CardDescription>{entry.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {entry.stack && entry.stack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {entry.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-medium text-[#0B2545] border border-sky-100"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                      {entry.link && (
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={entry.link}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Project
                          </a>
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-sky-50/40 p-6">
              <h2 className="text-base font-bold text-[#0B2545]">
                Verified Project Portfolio
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {projectsSection?.body ||
                  "TECHLURA only publishes real, verified client and internal projects added by the administrator through Website Content Management."}
              </p>
            </div>
          )}

          <div>
            <h2 className="text-2xl font-extrabold text-[#0B2545] mb-6">
              Core Engineering Focus Areas
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {capabilityAreas.map((area) => {
                const Icon = area.icon;
                return (
                  <Card key={area.title}>
                    <CardHeader>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700 border border-sky-100 mb-2">
                        <Icon className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-base">{area.title}</CardTitle>
                      <CardDescription>{area.desc}</CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/contact?enquiry=technology_services">
                Start a Project With Us
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/services">Explore Technology Services</Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
