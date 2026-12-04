import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ certificateNumber: string }> }
) {
  const { certificateNumber } = await params;
  const cleaned = decodeURIComponent(certificateNumber || "").trim();

  if (!cleaned) {
    return NextResponse.json(
      { error: "Certificate ID is required." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const { data, error } = await supabase.rpc("verify_certificate", {
    cert_num: cleaned,
  });

  if (error) {
    return NextResponse.json(
      { error: "Failed to verify certificate." },
      { status: 500 }
    );
  }

  if (!Array.isArray(data) || data.length === 0) {
    return NextResponse.json(
      { error: "Certificate not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ certificate: data[0] });
}
