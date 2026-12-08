import fs from "node:fs/promises";
import path from "node:path";
import { getPublicAssetUrl } from "@/lib/data/public";

/**
 * Loads the official TECHLURA certificate template bytes (PDF or image).
 * Reads bundled /public assets directly from disk and falls back to HTTP fetch for Supabase Storage paths.
 */
export async function loadCertificateTemplateBytes(
  templatePath: string | null | undefined
): Promise<Uint8Array | null> {
  if (!templatePath) return null;

  if (templatePath.startsWith("/") && !templatePath.startsWith("//")) {
    try {
      const safeRel = templatePath.replace(/^\/+/, "");
      const absPath = path.resolve(process.cwd(), "public", safeRel);
      const publicRoot = path.resolve(process.cwd(), "public");
      if (!absPath.startsWith(publicRoot + path.sep)) return null;
      const buf = await fs.readFile(absPath);
      return new Uint8Array(buf);
    } catch {
      return null;
    }
  }

  const templateUrl = getPublicAssetUrl(templatePath);
  if (!templateUrl) return null;

  try {
    const resp = await fetch(templateUrl, {
      signal: AbortSignal.timeout(4500),
    });
    if (resp.ok) {
      return new Uint8Array(await resp.arrayBuffer());
    }
  } catch {
    return null;
  }

  return null;
}
