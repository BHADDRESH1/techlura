import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminRootRedirectPage() {
  await requireAdmin();
  redirect("/admin/dashboard");
}
