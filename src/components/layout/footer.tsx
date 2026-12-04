import React from "react";
import Link from "next/link";
import { MapPin, Building2, ShieldCheck, Users } from "lucide-react";
import { COMPANY_INFO } from "@/lib/constants/company";
import { TechluraLogo } from "@/components/brand/techlura-logo";

interface FooterProps {
  logoUrl?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  streetAddress?: string | null;
  websiteUrl?: string | null;
  socialLinks?: Record<string, string>;
}

export function Footer({
  logoUrl,
  contactEmail,
  contactPhone,
  streetAddress,
  websiteUrl,
  socialLinks = {},
}: FooterProps) {
  const currentYear = new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  const activeSocials = Object.entries(socialLinks).filter(([, url]) =>
    Boolean(url && (url.startsWith("https://") || url.startsWith("http://")))
  );
  return (
    <footer className="border-t border-sky-100 bg-[#0B2545] text-slate-200">
      <div className="techlura-container py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <TechluraLogo logoUrl={logoUrl} variant="light" showTagline />
            <p className="text-sm text-sky-100/85 leading-relaxed">
              {COMPANY_INFO.brandStatement}
            </p>
            <div className="space-y-1.5 text-xs text-sky-200/85">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <span>{COMPANY_INFO.headquarters}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <span>
                  {COMPANY_INFO.registration} ({COMPANY_INFO.udyamNumber})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <span>Team Size: {COMPANY_INFO.teamSize}</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <span>{COMPANY_INFO.industry}</span>
              </div>
            </div>
          </div>

          {/* Core Divisions */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Core Divisions
            </h3>
            <ul className="space-y-2.5 text-sm text-sky-100/80">
              <li>
                <Link
                  href="/services"
                  className="hover:text-white transition-colors"
                >
                  Techlura Technology Services
                </Link>
              </li>
              <li>
                <Link
                  href="/learning"
                  className="hover:text-white transition-colors"
                >
                  Techlura Learning &amp; Development
                </Link>
              </li>
              <li>
                <Link
                  href="/internships"
                  className="hover:text-white transition-colors"
                >
                  Internship Programs
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="hover:text-white transition-colors"
                >
                  Projects &amp; Solutions
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  className="hover:text-white transition-colors"
                >
                  Events &amp; Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Portal */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Company &amp; Portals
            </h3>
            <ul className="space-y-2.5 text-sm text-sky-100/80">
              <li>
                <Link
                  href="/about"
                  className="hover:text-white transition-colors"
                >
                  About Techlura
                </Link>
              </li>
              <li>
                <Link
                  href="/team"
                  className="hover:text-white transition-colors"
                >
                  Leadership &amp; Our Team
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-white transition-colors"
                >
                  Intern Login
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="hover:text-white transition-colors"
                >
                  Intern Registration
                </Link>
              </li>
              <li>
                <Link
                  href="/verify"
                  className="hover:text-white transition-colors"
                >
                  Verify Certificate
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/login"
                  className="hover:text-white transition-colors text-sky-300/80"
                >
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Official Contact
            </h3>
            <div className="space-y-2.5 text-sm text-sky-100/80">
              <p>
                <span className="text-sky-300 font-medium">Founder:</span>{" "}
                {COMPANY_INFO.founder.name}
              </p>
              <p>
                <span className="text-sky-300 font-medium">Location:</span>{" "}
                {COMPANY_INFO.headquarters}
              </p>
              {streetAddress ? (
                <p>
                  <span className="text-sky-300 font-medium">Address:</span>{" "}
                  {streetAddress}
                </p>
              ) : null}
              {contactEmail ? (
                <p>
                  <span className="text-sky-300 font-medium">Email:</span>{" "}
                  <a
                    href={`mailto:${contactEmail}`}
                    className="underline underline-offset-2 hover:text-white"
                  >
                    {contactEmail}
                  </a>
                </p>
              ) : (
                <p className="text-xs text-sky-200/70">
                  Official email can be configured by admin in Company Settings.
                </p>
              )}
              {contactPhone ? (
                <p>
                  <span className="text-sky-300 font-medium">Phone:</span>{" "}
                  {contactPhone}
                </p>
              ) : null}
              {websiteUrl ? (
                <p>
                  <span className="text-sky-300 font-medium">Website:</span>{" "}
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-white"
                  >
                    {websiteUrl}
                  </a>
                </p>
              ) : null}
              {activeSocials.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeSocials.map(([label, url]) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs text-sky-100 hover:bg-white/15"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              )}
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
                >
                  Send an Enquiry
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-sky-200/75">
          <p>
            &copy; {currentYear} {COMPANY_INFO.name}. All rights
            reserved. ({COMPANY_INFO.registration})
          </p>
          <p>
            {COMPANY_INFO.tagline} &mdash; {COMPANY_INFO.headquarters}
          </p>
        </div>
      </div>
    </footer>
  );
}
