import { NextResponse } from "next/server";
import { z } from "zod";
import { assertAdminApi } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateCertificatePdf } from "@/lib/certificates/generate-pdf";
import { loadCompanyLogoBytes } from "@/lib/certificates/load-logo";
import { loadCertificateTemplateBytes } from "@/lib/certificates/load-template";
import { getCompanySettings } from "@/lib/data/public";
import { getAppUrl } from "@/lib/url";

const previewSchema = z.object({
  enrollment_id: z.string().uuid().optional(),
  sample: z.boolean().optional(),
  intern_name: z.string().trim().min(1).max(150).optional(),
  program_title: z.string().trim().min(1).max(180).optional(),
  duration_label: z.string().trim().min(1).max(60).optional(),
  start_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  completion_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  is_demonstration_template: z.boolean().default(true),
});

export async function POST(req: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = previewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid preview payload." },
        { status: 400 }
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    let internName = parsed.data.intern_name || "Priya Narayanan";
    let programTitle = parsed.data.program_title || "Full Stack Development";
    let durationLabel = parsed.data.duration_label || "1 Month";
    let startDate = parsed.data.start_date;
    const completionDate = parsed.data.completion_date || today;
    const certificateNumber = "TL-PREVIEW-2026";

    if (parsed.data.enrollment_id && !parsed.data.sample) {
      const adminClient = createAdminClient();
      if (!adminClient) {
        return NextResponse.json(
          { error: "Database not configured." },
          { status: 503 }
        );
      }

      const { data: enrollment } = await adminClient
        .from("enrollments")
        .select(
          "*, intern:profiles!enrollments_intern_id_fkey(*), program:internship_programs(*)"
        )
        .eq("id", parsed.data.enrollment_id)
        .maybeSingle();

      if (!enrollment) {
        return NextResponse.json(
          { error: "Enrollment not found." },
          { status: 404 }
        );
      }

      internName = enrollment.intern?.full_name || internName;
      programTitle = enrollment.program?.title || programTitle;
      durationLabel = enrollment.duration_snapshot || durationLabel;
      startDate =
        startDate ||
        enrollment.verified_at?.slice(0, 10) ||
        enrollment.created_at?.slice(0, 10);
    }

    const settings = await getCompanySettings();
    const appUrl = getAppUrl(req);
    const [logoBytes, templateBytes] = await Promise.all([
      loadCompanyLogoBytes(settings.company_logo_path),
      loadCertificateTemplateBytes(settings.certificate_template_path),
    ]);

    const pdfBytes = await generateCertificatePdf({
      certificateNumber,
      internName,
      programTitle,
      durationLabel,
      startDate,
      completionDate,
      issuedDate: today,
      verificationUrl: `${appUrl}/verify/${encodeURIComponent(certificateNumber)}`,
      authorizedSignatoryName: settings.authorized_signatory_name,
      authorizedSignatoryTitle: settings.authorized_signatory_title,
      companyLogoBytes: logoBytes,
      templateBytes,
      isDemonstrationTemplate: parsed.data.is_demonstration_template,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="certificate-preview.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to generate certificate preview." },
      { status: 400 }
    );
  }
}
