"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, ShieldCheck, GraduationCap } from "lucide-react";
import { TechluraLogo } from "@/components/brand/techlura-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavbarProps {
  logoUrl?: string | null;
  userRole?: "admin" | "intern" | null;
}

const primaryLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Technology Services" },
  { href: "/learning", label: "Learning & Development" },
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
    <header className="sticky top-0 z-40 w-full border-b border-sky-100 bg-white/95 backdrop-blur-md">
      <div className="techlura-container flex h-16 items-center justify-between gap-4">
        <TechluraLogo logoUrl={logoUrl} showTagline />

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {primaryLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "bg-sky-50 text-[#0B2545] font-semibold"
                  : "text-slate-600 hover:bg-sky-50/60 hover:text-[#0B2545]"
              )}
            >
              {link.label}
            </Link>
          ))}

          {/* More dropdown for Projects, Events, Team, Verify, Contact */}
          <div
            className="relative"
            onMouseEnter={() => setCompanyMenuOpen(true)}
            onMouseLeave={() => setCompanyMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCompanyMenuOpen((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer",
                moreLinks.some((l) => isActive(l.href))
                  ? "bg-sky-50 text-[#0B2545] font-semibold"
                  : "text-slate-600 hover:bg-sky-50/60 hover:text-[#0B2545]"
              )}
            >
              Company & More
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {companyMenuOpen && (
              <div className="absolute right-0 top-full pt-1 w-52">
                <div className="rounded-xl border border-sky-100 bg-white p-1.5 shadow-lg">
                  {moreLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setCompanyMenuOpen(false)}
                      className={cn(
                        "block rounded-lg px-3 py-2 text-sm transition-colors",
                        isActive(link.href)
                          ? "bg-sky-50 font-semibold text-[#0B2545]"
                          : "text-slate-600 hover:bg-sky-50 hover:text-[#0B2545]"
                      )}
                    >
                      {link.label}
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
                <ShieldCheck className="h-4 w-4" />
                Admin Dashboard
              </Link>
            </Button>
          ) : userRole === "intern" ? (
            <Button asChild size="sm" variant="primary">
              <Link href="/dashboard">
                <GraduationCap className="h-4 w-4" />
                Intern Dashboard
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
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-sky-100 text-[#0B2545] hover:bg-sky-50"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-sky-100 bg-white px-4 py-4 space-y-2">
          {[...primaryLinks, ...moreLinks].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "block rounded-lg px-3 py-2 text-sm font-medium",
                isActive(link.href)
                  ? "bg-sky-50 font-semibold text-[#0B2545]"
                  : "text-slate-700 hover:bg-sky-50"
              )}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-sky-100 flex flex-col gap-2">
            {userRole === "admin" ? (
              <Button asChild className="w-full">
                <Link href="/admin/dashboard" onClick={() => setMobileOpen(false)}>
                  Admin Dashboard
                </Link>
              </Button>
            ) : userRole === "intern" ? (
              <Button asChild variant="primary" className="w-full">
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  Intern Dashboard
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
                    Intern Registration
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
