import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateCertificatePdf } from "@/lib/certificates/generate-pdf";
import { getCompanySettings } from "@/lib/data/public";
import { loadCompanyLogoBytes } from "@/lib/certificates/load-logo";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ certificateId: string }> }
) {
  const { certificateId } = await params;
  const supabase = await createClient();
  const adminClient = createAdminClient();

  if (!supabase || !adminClient) {
    return NextResponse.json(
      { error: "Service not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const { data: cert } = await adminClient
    .from("certificates")
    .select("*")
    .eq("id", certificateId)
    .maybeSingle();

  if (!cert) {
    return NextResponse.json(
      { error: "Certificate not found." },
      { status: 404 }
    );
  }

  if (profile?.role !== "admin" && cert.intern_id !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (profile?.role !== "admin" && !cert.is_valid) {
    return NextResponse.json(
      { error: "This certificate has been revoked by the administrator." },
      { status: 403 }
    );
  }

  if (cert.pdf_path) {
    const { data: signed } = await adminClient.storage
      .from("certificates")
      .createSignedUrl(cert.pdf_path, 120);
    if (signed?.signedUrl) {
      return NextResponse.redirect(signed.signedUrl);
    }
  }

  // Fallback on-the-fly PDF generation if file not stored yet
  const settings = await getCompanySettings();
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000";

  const logoBytes = await loadCompanyLogoBytes(settings.company_logo_path);

  const pdfBytes = await generateCertificatePdf({
    certificateNumber: cert.certificate_number,
    internName: cert.intern_name_snapshot,
    programTitle: cert.program_title_snapshot,
    durationLabel: cert.duration_snapshot,
    completionDate: cert.completion_date,
    verificationUrl: `${appUrl}/verify/${encodeURIComponent(cert.certificate_number)}`,
    authorizedSignatoryName: settings.authorized_signatory_name,
    authorizedSignatoryTitle: settings.authorized_signatory_title,
    companyLogoBytes: logoBytes,
    isDemonstrationTemplate: cert.is_demonstration_template,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${cert.certificate_number}.pdf"`,
    },
  });
}
