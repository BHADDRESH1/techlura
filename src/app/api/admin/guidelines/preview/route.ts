import { NextResponse } from "next/server";
import { z } from "zod";
import { assertAdminApi } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCompanySettings } from "@/lib/data/public";
import { loadCompanyLogoBytes } from "@/lib/certificates/load-logo";
import { generateGuidelinePdf } from "@/lib/guidelines/generate-guideline-pdf";

const previewSchema = z.object({
  program_id: z.string().uuid(),
  title: z.string().trim().min(2).max(200).default("Internship Guidelines"),
  content_html: z.string().max(50000).default(""),
  version: z.number().int().min(1).default(1),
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
        { error: parsed.error.issues[0]?.message || "Invalid preview data." },
        { status: 400 }
      );
    }

    let programTitle = "Internship Program";
    const adminClient = createAdminClient();
    if (adminClient) {
      const { data: program } = await adminClient
        .from("internship_programs")
        .select("title")
        .eq("id", parsed.data.program_id)
        .maybeSingle();
      if (program?.title) programTitle = program.title;
    }

    const settings = await getCompanySettings();
    const logoBytes = await loadCompanyLogoBytes(settings.company_logo_path);

    const pdfBytes = await generateGuidelinePdf({
      programTitle,
      title: parsed.data.title,
      contentHtml: parsed.data.content_html,
      version: parsed.data.version,
      updatedDate: new Date().toISOString().slice(0, 10),
      companyLogoBytes: logoBytes,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="guidelines-preview.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to render guidelines PDF preview." },
      { status: 400 }
    );
  }
}
