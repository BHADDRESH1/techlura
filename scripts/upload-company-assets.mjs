/**
 * Sync Official Bundled TECHLURA Brand Assets to Supabase Storage & Database
 *
 * Uploads the official company logo, Udyam Registration Certificate PDF, and
 * Company Profile PDF from public/ into the Supabase `public-assets` bucket
 * and updates `public.company_settings` (`id = 'default'`).
 *
 * Usage:
 *   node --env-file=.env.local scripts/upload-company-assets.mjs
 */

import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ASSETS = [
  {
    field: "company_logo_path",
    localPath: path.join(process.cwd(), "public", "brand", "techlura-logo.png"),
    storagePath: "company/company_logo_path/techlura-logo.png",
    contentType: "image/png",
  },
  {
    field: "udyam_certificate_path",
    localPath: path.join(
      process.cwd(),
      "public",
      "documents",
      "techlura-udyam-registration.pdf"
    ),
    storagePath:
      "company/udyam_certificate_path/techlura-udyam-registration.pdf",
    contentType: "application/pdf",
  },
  {
    field: "company_profile_pdf_path",
    localPath: path.join(
      process.cwd(),
      "public",
      "documents",
      "techlura-company-profile.pdf"
    ),
    storagePath:
      "company/company_profile_pdf_path/techlura-company-profile.pdf",
    contentType: "application/pdf",
  },
  {
    field: "certificate_template_path",
    localPath: path.join(
      process.cwd(),
      "public",
      "documents",
      "techlura-certificate-template.pdf"
    ),
    storagePath:
      "company/certificate_template_path/techlura-certificate-template.pdf",
    contentType: "application/pdf",
  },
];

async function main() {
  const updates = {};

  for (const asset of ASSETS) {
    const fileBytes = await fs.readFile(asset.localPath);
    const { error: uploadErr } = await supabase.storage
      .from("public-assets")
      .upload(asset.storagePath, fileBytes, {
        contentType: asset.contentType,
        upsert: true,
      });

    if (uploadErr) {
      throw new Error(
        `Failed uploading ${asset.field} (${asset.storagePath}): ${uploadErr.message}`
      );
    }

    updates[asset.field] = asset.storagePath;
    console.log(`Uploaded ${asset.field} -> public-assets/${asset.storagePath}`);
  }

  const { error: dbErr } = await supabase
    .from("company_settings")
    .update({
      ...updates,
      google_form_url: "https://forms.gle/zj5orU8stCaAoS9CA",
      contact_email: "hr.techlura@gmail.com",
      contact_phone: "+91 9182132055 / +91 9014353249",
      street_address:
        "G-2, Sri Royal Residency, FCI Colony, Nawabpet, Nellore, AP - 524002",
    })
    .eq("id", "default");

  if (dbErr) {
    throw new Error(`Failed updating company_settings: ${dbErr.message}`);
  }

  console.log("Updated company_settings with official logo, Udyam certificate, and company profile PDF.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
