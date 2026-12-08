import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { assertAdminApi, logAdminAction } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { issueCertificateSchema } from "@/lib/validation/schemas";
import { generateCertificatePdf } from "@/lib/certificates/generate-pdf";
import { getCompanySettings } from "@/lib/data/public";
import { loadCompanyLogoBytes } from "@/lib/certificates/load-logo";
import { loadCertificateTemplateBytes } from "@/lib/certificates/load-template";
import { getAppUrl } from "@/lib/url";

export async function POST(req: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Database not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = issueCertificateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request." },
        { status: 400 }
      );
    }

    // 1. Fetch enrollment + intern + program
    const { data: enrollment } = await adminClient
      .from("enrollments")
      .select(
        "*, intern:profiles!enrollments_intern_id_fkey(*), program:internship_programs(*)"
      )
      .eq("id", parsed.data.enrollment_id)
      .maybeSingle();

    if (!enrollment || enrollment.status !== "approved") {
      return NextResponse.json(
        { error: "Enrollment must be approved before issuing a certificate." },
        { status: 400 }
      );
    }

    // 2. Enforce: Admin can issue certificates ONLY after approving the intern's task
    const { data: approvedSubmission } = await adminClient
      .from("submissions")
      .select("id, status")
      .eq("enrollment_id", enrollment.id)
      .eq("status", "approved")
      .maybeSingle();

    if (!approvedSubmission) {
      return NextResponse.json(
        {
          error:
            "Cannot issue certificate until the intern's task submission for this enrollment has been approved.",
        },
        { status: 400 }
      );
    }

    // 3. Check if already issued
    const { data: existingCert } = await adminClient
      .from("certificates")
      .select("id")
      .eq("enrollment_id", enrollment.id)
      .maybeSingle();

    if (existingCert) {
      return NextResponse.json(
        { error: "A certificate has already been issued for this enrollment." },
        { status: 409 }
      );
    }

    const year = new Date().getFullYear();
    const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
    const certificateNumber = `TL-${year}-${rand}`;

    const internName = enrollment.intern?.full_name || "Intern";
    const programTitle = enrollment.program?.title || "Internship Program";
    const durationLabel = enrollment.duration_snapshot;

    const settings = await getCompanySettings();
    const appUrl = getAppUrl(req);
    const today = new Date().toISOString().slice(0, 10);
    const startDate =
      parsed.data.start_date ||
      enrollment.verified_at?.slice(0, 10) ||
      enrollment.created_at?.slice(0, 10);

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
      completionDate: parsed.data.completion_date,
      issuedDate: today,
      verificationUrl: `${appUrl}/verify/${encodeURIComponent(certificateNumber)}`,
      authorizedSignatoryName: settings.authorized_signatory_name,
      authorizedSignatoryTitle: settings.authorized_signatory_title,
      companyLogoBytes: logoBytes,
      templateBytes,
      isDemonstrationTemplate: parsed.data.is_demonstration_template,
    });

    const pdfPath = `${enrollment.intern_id}/${certificateNumber}.pdf`;
    const { error: uploadErr } = await adminClient.storage
      .from("certificates")
      .upload(pdfPath, pdfBytes, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: "Failed to store generated certificate PDF." },
        { status: 500 }
      );
    }

    const { data: cert, error: insErr } = await adminClient
      .from("certificates")
      .insert({
        intern_id: enrollment.intern_id,
        enrollment_id: enrollment.id,
        certificate_number: certificateNumber,
        intern_name_snapshot: internName,
        program_title_snapshot: programTitle,
        duration_snapshot: durationLabel,
        completion_date: parsed.data.completion_date,
        pdf_path: pdfPath,
        is_valid: true,
        is_demonstration_template: parsed.data.is_demonstration_template,
        issued_by: auth.userId,
      })
      .select("*")
      .single();

    if (insErr || !cert) {
      return NextResponse.json(
        { error: insErr?.message || "Failed to record certificate." },
        { status: 500 }
      );
    }

    await logAdminAction(
      auth.userId,
      "certificate_issued",
      "certificate",
      cert.id,
      {
        certificate_number: certificateNumber,
        intern_id: enrollment.intern_id,
        enrollment_id: enrollment.id,
        is_demonstration_template: parsed.data.is_demonstration_template,
      }
    );

    return NextResponse.json({ certificate: cert }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid certificate issuance payload." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Database not configured." },
      { status: 503 }
    );
  }

  try {
    const { certificate_id, is_valid } = await req.json();
    if (!certificate_id || typeof is_valid !== "boolean") {
      return NextResponse.json(
        { error: "Certificate ID and validity boolean required." },
        { status: 400 }
      );
    }

    const { data, error } = await adminClient
      .from("certificates")
      .update({ is_valid })
      .eq("id", certificate_id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Certificate not found." },
        { status: 404 }
      );
    }

    await logAdminAction(
      auth.userId,
      is_valid ? "certificate_restored" : "certificate_revoked",
      "certificate",
      data.id,
      { certificate_number: data.certificate_number }
    );

    return NextResponse.json({ certificate: data });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}
