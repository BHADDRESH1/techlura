import fs from "node:fs/promises";
import path from "node:path";
import { getPublicAssetUrl } from "@/lib/data/public";

/**
 * Loads official TECHLURA logo bytes for embedding inside generated certificate PDFs.
 * Reads bundled /public assets directly from disk and falls back to HTTP fetch for Supabase Storage paths.
 */
export async function loadCompanyLogoBytes(
  logoPath: string | null | undefined
): Promise<Uint8Array | null> {
  if (!logoPath) return null;

  if (logoPath.startsWith("/") && !logoPath.startsWith("//")) {
    try {
      const safeRel = logoPath.replace(/^\/+/, "");
      const absPath = path.resolve(process.cwd(), "public", safeRel);
      const publicRoot = path.resolve(process.cwd(), "public");
      if (!absPath.startsWith(publicRoot + path.sep)) return null;
      const buf = await fs.readFile(absPath);
      return new Uint8Array(buf);
    } catch {
      return null;
    }
  }

  const logoUrl = getPublicAssetUrl(logoPath);
  if (!logoUrl) return null;

  try {
    const resp = await fetch(logoUrl, { signal: AbortSignal.timeout(4500) });
    if (resp.ok) {
      return new Uint8Array(await resp.arrayBuffer());
    }
  } catch {
    return null;
  }
  return null;
}
