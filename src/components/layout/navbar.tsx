"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  GraduationCap,
  Award,
} from "lucide-react";
import { TechluraLogo } from "@/components/brand/techlura-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavbarProps {
  logoUrl?: string | null;
  userRole?: "admin" | "intern" | null;
}

const primaryLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/learning", label: "Learning" },
  { href: "/internships", label: "Internships" },
];

const moreLinks = [
  { href: "/projects", label: "Projects" },
  { href: "/events", label: "Events" },
  { href: "/team", label: "Our Team" },
  { href: "/verify", label: "Verify Certificate" },
  { href: "/contact", label: "Contact Us" },
  { href: "/admin/login", label: "Admin Login" },
];

export function Navbar({ logoUrl, userRole }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [companyMenuOpen, setCompanyMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-lg">
      <div className="techlura-container flex h-16 items-center justify-between gap-4">
        <TechluraLogo logoUrl={logoUrl} showTagline />

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {primaryLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                isActive(link.href)
                  ? "bg-sky-50 text-[#0B2545] font-semibold shadow-2xs ring-1 ring-sky-200/70"
                  : "text-slate-600 hover:bg-slate-100/70 hover:text-[#0B2545]"
              )}
            >
              {link.label}
            </Link>
          ))}

          {/* Company & More dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setCompanyMenuOpen(true)}
            onMouseLeave={() => setCompanyMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCompanyMenuOpen((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 cursor-pointer",
                moreLinks.some((l) => isActive(l.href))
                  ? "bg-sky-50 text-[#0B2545] font-semibold ring-1 ring-sky-200/70"
                  : "text-slate-600 hover:bg-slate-100/70 hover:text-[#0B2545]"
              )}
            >
              Company &amp; More
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-150",
                  companyMenuOpen && "rotate-180"
                )}
              />
            </button>
            {companyMenuOpen && (
              <div className="absolute right-0 top-full pt-1.5 w-56 z-50">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xl shadow-slate-900/10 animate-fade-up">
                  {moreLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setCompanyMenuOpen(false)}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors",
                        isActive(link.href)
                          ? "bg-sky-50 font-semibold text-[#0B2545]"
                          : "text-slate-600 hover:bg-slate-50 hover:text-[#0B2545]"
                      )}
                    >
                      <span>{link.label}</span>
                      {link.href === "/verify" && (
                        <Award className="h-3.5 w-3.5 text-sky-600" />
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          {userRole === "admin" ? (
            <Button asChild size="sm">
              <Link href="/admin/dashboard">
                <ShieldCheck className="h-4 w-4 text-cyan-300" />
                Admin Console
              </Link>
            </Button>
          ) : userRole === "intern" ? (
            <Button asChild size="sm" variant="primary">
              <Link href="/dashboard">
                <GraduationCap className="h-4 w-4" />
                Intern Workspace
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Intern Login</Link>
              </Button>
              <Button asChild variant="primary" size="sm">
                <Link href="/register">Apply / Register</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B2545] hover:bg-sky-50 transition-colors cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 py-5 space-y-4 shadow-lg animate-fade-up max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="space-y-1">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Platform
            </p>
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive(link.href)
                    ? "bg-sky-50 font-semibold text-[#0B2545]"
                    : "text-slate-700 hover:bg-slate-50"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="space-y-1 border-t border-slate-100 pt-3">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Company &amp; Portals
            </p>
            <div className="grid grid-cols-2 gap-1">
              {moreLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive(link.href)
                      ? "bg-sky-50 font-semibold text-[#0B2545]"
                      : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
            {userRole === "admin" ? (
              <Button asChild className="w-full">
                <Link
                  href="/admin/dashboard"
                  onClick={() => setMobileOpen(false)}
                >
                  <ShieldCheck className="h-4 w-4 text-cyan-300" />
                  Admin Console
                </Link>
              </Button>
            ) : userRole === "intern" ? (
              <Button asChild variant="primary" className="w-full">
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  <GraduationCap className="h-4 w-4" />
                  Intern Workspace
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    Intern Login
                  </Link>
                </Button>
                <Button asChild variant="primary" className="w-full">
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    Apply / Intern Registration
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
