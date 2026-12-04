import { NextResponse } from "next/server";
import { contactEnquirySchema } from "@/lib/validation/schemas";
import { createClient } from "@/lib/supabase/server";
import { classifySupabaseError } from "@/lib/supabase/errors";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactEnquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please check the form fields and try again.",
        },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        {
          error:
            "Database connection is not configured yet. Configure Supabase environment variables to store contact enquiries.",
        },
        { status: 503 }
      );
    }

    const { error } = await supabase.from("contact_enquiries").insert({
      full_name: parsed.data.full_name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      organization: parsed.data.organization || null,
      enquiry_type: parsed.data.enquiry_type,
      message: parsed.data.message,
      status: "new",
    });

    if (error) {
      const classified = classifySupabaseError(
        error,
        "contact:insert",
        "Failed to save enquiry. Please try again."
      );
      return NextResponse.json(
        { error: classified.message },
        { status: classified.status }
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    const classified = classifySupabaseError(
      err,
      "contact:unexpected",
      "Invalid request payload."
    );
    return NextResponse.json(
      { error: classified.message },
      { status: classified.isNetworkError ? 503 : 400 }
    );
  }
}
