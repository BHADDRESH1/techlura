import React from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getCurrentSession } from "@/lib/auth/session";
import { getCompanySettings, getPublicAssetUrl } from "@/lib/data/public";

export async function PublicShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, settings] = await Promise.all([
    getCurrentSession(),
    getCompanySettings(),
  ]);

  const logoUrl = getPublicAssetUrl(settings.company_logo_path);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar
        logoUrl={logoUrl}
        userRole={session?.profile?.role ?? null}
      />
      <main className="flex-1">{children}</main>
      <Footer
        logoUrl={logoUrl}
        contactEmail={settings.contact_email}
        contactPhone={settings.contact_phone}
        streetAddress={settings.street_address}
        websiteUrl={settings.website_url}
        socialLinks={settings.social_links}
      />
    </div>
  );
}
