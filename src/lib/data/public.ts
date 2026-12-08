import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createAnonClient } from "@/lib/supabase/anon";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import {
  INITIAL_INTERNSHIP_DURATIONS,
  INITIAL_INTERNSHIP_PROGRAMS,
} from "@/lib/constants/company";
import type {
  CompanySettings,
  InternshipProgram,
  ProgramDuration,
  WebsiteContent,
} from "@/lib/types/database";

const STATIC_TIMESTAMP = "2026-01-01T00:00:00.000Z";

export const DEFAULT_PROGRAM_THUMBNAILS: Record<string, string> = {
  "web-development": "/programs/web-development.jpg",
  "full-stack-development": "/programs/full-stack-development.jpg",
  "python-development": "/programs/python-development.jpg",
  "ai-machine-learning": "/programs/ai-machine-learning.jpg",
  "artificial-intelligence-machine-learning": "/programs/ai-machine-learning.jpg",
  "generative-ai-internship-program": "/programs/ai-machine-learning.jpg",
  "ui-ux-design": "/programs/ui-ux-design.jpg",
  "data-science": "/programs/data-science.jpg",
};

export function getProgramThumbnailUrl(
  thumbnailPath: string | null | undefined,
  slug?: string | null
): string {
  const explicit = getPublicAssetUrl(thumbnailPath);
  if (explicit) return explicit;
  if (slug && DEFAULT_PROGRAM_THUMBNAILS[slug]) {
    return DEFAULT_PROGRAM_THUMBNAILS[slug];
  }
  return "/programs/web-development.jpg";
}

export function getPublicAssetUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    (path.startsWith("/") && !path.startsWith("//"))
  ) {
    return path;
  }
  const { url, isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) return null;
  const cleanPath = path.replace(/^public-assets\//, "").replace(/^\/+/, "");
  return `${url}/storage/v1/object/public/public-assets/${cleanPath}`;
}

const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  id: "default",
  google_form_url: "https://forms.gle/zj5orU8stCaAoS9CA",
  upi_id: null,
  upi_instructions:
    "Scan the official Techlura UPI QR code using any UPI app, pay the exact program fee shown above, and submit your payment screenshot with UPI transaction/reference ID through the Google Form button below.",
  upi_qr_path: null,
  company_logo_path: "/brand/techlura-logo.png",
  udyam_certificate_path: "/documents/techlura-udyam-registration.pdf",
  company_certificates_paths: [],
  company_profile_pdf_path: "/documents/techlura-company-profile.pdf",
  founder_photo_path: null,
  team_photos_paths: [],
  certificate_template_path: "/documents/techlura-certificate-template.pdf",
  authorized_signatory_name: null,
  authorized_signatory_title: null,
  contact_email: "hr.techlura@gmail.com",
  contact_phone: "+91 9182132055 / +91 9014353249",
  street_address:
    "G-2, Sri Royal Residency, FCI Colony, Nawabpet, Nellore, AP - 524002",
  website_url: null,
  social_links: {},
  allowed_submission_extensions: ["pdf", "zip", "docx", "pptx"],
  max_submission_size_mb: 25,
  updated_at: STATIC_TIMESTAMP,
};

const FALLBACK_PROGRAMS: InternshipProgram[] = INITIAL_INTERNSHIP_PROGRAMS.map(
  (prog, idx) => ({
    id: `fallback-program-${idx + 1}`,
    slug: prog.slug,
    title: prog.title,
    description: prog.description,
    domain: prog.domain,
    skills: [...prog.skills],
    thumbnail_path: DEFAULT_PROGRAM_THUMBNAILS[prog.slug] ?? null,
    github_required: false,
    linkedin_required: false,
    is_published: true,
    created_at: STATIC_TIMESTAMP,
    updated_at: STATIC_TIMESTAMP,
    durations: INITIAL_INTERNSHIP_DURATIONS.map((dur, dIdx) => ({
      id: `fallback-dur-${idx + 1}-${dIdx + 1}`,
      program_id: `fallback-program-${idx + 1}`,
      duration_label: dur.duration_label,
      fee: dur.fee,
      sort_order: dur.sort_order,
      is_active: true,
      created_at: STATIC_TIMESTAMP,
    })),
  })
);

const fetchCompanySettingsCached = unstable_cache(
  async (): Promise<CompanySettings> => {
    const supabase = createAnonClient();
    if (!supabase) {
      throw new Error("SUPABASE_UNCONFIGURED");
    }

    const { data, error } = await supabase
      .from("company_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (error || !data) {
      throw new Error(error?.message || "COMPANY_SETTINGS_NOT_FOUND");
    }

    const raw = data as Partial<CompanySettings>;
    return {
      ...DEFAULT_COMPANY_SETTINGS,
      ...raw,
      google_form_url:
        raw.google_form_url || DEFAULT_COMPANY_SETTINGS.google_form_url,
      company_logo_path:
        raw.company_logo_path || DEFAULT_COMPANY_SETTINGS.company_logo_path,
      udyam_certificate_path:
        raw.udyam_certificate_path ||
        DEFAULT_COMPANY_SETTINGS.udyam_certificate_path,
      company_profile_pdf_path:
        raw.company_profile_pdf_path ||
        DEFAULT_COMPANY_SETTINGS.company_profile_pdf_path,
      certificate_template_path:
        raw.certificate_template_path ||
        DEFAULT_COMPANY_SETTINGS.certificate_template_path,
      contact_email:
        raw.contact_email || DEFAULT_COMPANY_SETTINGS.contact_email,
      contact_phone:
        raw.contact_phone || DEFAULT_COMPANY_SETTINGS.contact_phone,
      street_address:
        raw.street_address || DEFAULT_COMPANY_SETTINGS.street_address,
    };
  },
  ["company-settings"],
  { revalidate: 60, tags: ["company-settings"] }
);

const fetchPublishedProgramsCached = unstable_cache(
  async (): Promise<InternshipProgram[]> => {
    const supabase = createAnonClient();
    if (!supabase) {
      throw new Error("SUPABASE_UNCONFIGURED");
    }

    const { data: programs, error } = await supabase
      .from("internship_programs")
      .select("*, durations:program_durations(*)")
      .eq("is_published", true)
      .order("created_at", { ascending: true });

    if (error || !programs || programs.length === 0) {
      throw new Error(error?.message || "PROGRAMS_NOT_FOUND");
    }

    return (programs as InternshipProgram[]).map((prog) => ({
      ...prog,
      durations: ((prog.durations || []) as ProgramDuration[])
        .filter((d) => d.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    }));
  },
  ["published-programs"],
  { revalidate: 60, tags: ["programs"] }
);

const fetchWebsiteContentMapCached = unstable_cache(
  async (): Promise<Record<string, WebsiteContent>> => {
    const supabase = createAnonClient();
    if (!supabase) {
      throw new Error("SUPABASE_UNCONFIGURED");
    }

    const { data, error } = await supabase
      .from("website_content")
      .select("*")
      .eq("is_published", true);

    if (error || !data) {
      throw new Error(error?.message || "WEBSITE_CONTENT_NOT_FOUND");
    }

    const map: Record<string, WebsiteContent> = {};
    for (const row of data as WebsiteContent[]) {
      map[row.section_key] = row;
    }
    return map;
  },
  ["website-content-map"],
  { revalidate: 60, tags: ["website-content"] }
);

export const getCompanySettings = cache(async (): Promise<CompanySettings> => {
  try {
    return await fetchCompanySettingsCached();
  } catch {
    return DEFAULT_COMPANY_SETTINGS;
  }
});

export const getPublishedPrograms = cache(
  async (): Promise<InternshipProgram[]> => {
    try {
      return await fetchPublishedProgramsCached();
    } catch {
      return FALLBACK_PROGRAMS;
    }
  }
);

export const getWebsiteContentMap = cache(
  async (): Promise<Record<string, WebsiteContent>> => {
    try {
      return await fetchWebsiteContentMapCached();
    } catch {
      return {};
    }
  }
);
