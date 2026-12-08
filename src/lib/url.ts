export const PRODUCTION_APP_URL = "https://techlura-je8u.vercel.app";

export function isLocalhostUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "0.0.0.0" ||
      parsed.hostname === "::1"
    );
  } catch {
    return (
      url.includes("localhost") ||
      url.includes("127.0.0.1") ||
      url.includes("0.0.0.0")
    );
  }
}

function getRequestOrigin(req?: Request): string | null {
  if (!req) return null;

  const forwardedHost = req.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host =
    forwardedHost || req.headers.get("host")?.split(",")[0]?.trim() || "";

  if (host) {
    const proto =
      req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      (host.startsWith("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : "https");
    const candidate = `${proto}://${host}`;
    if (!isLocalhostUrl(candidate)) {
      return candidate.replace(/\/+$/, "");
    }
  }

  try {
    const parsed = new URL(req.url);
    if (!isLocalhostUrl(parsed.origin)) {
      return parsed.origin.replace(/\/+$/, "");
    }
  } catch {
    // ignore malformed req.url
  }

  return null;
}

/**
 * Resolves the canonical public application URL for auth callbacks and QR links.
 * Never returns localhost when running on Vercel or serving a non-localhost production request.
 */
export function getAppUrl(req?: Request): string {
  if (typeof window !== "undefined") {
    return window.location.origin.replace(/\/+$/, "");
  }

  const configured = (process.env.NEXT_PUBLIC_APP_URL || "")
    .trim()
    .replace(/\/+$/, "");
  const isProdEnv =
    process.env.NODE_ENV === "production" || process.env.VERCEL === "1";

  if (configured && (!isProdEnv || !isLocalhostUrl(configured))) {
    return configured;
  }

  const requestOrigin = getRequestOrigin(req);
  if (requestOrigin) {
    return requestOrigin;
  }

  const vercelProdHost = (process.env.VERCEL_PROJECT_PRODUCTION_URL || "").trim();
  if (vercelProdHost && !isLocalhostUrl(vercelProdHost)) {
    return `https://${vercelProdHost.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  if (isProdEnv) {
    return PRODUCTION_APP_URL;
  }

  return configured || "http://localhost:3000";
}

export function sanitizeNextPath(
  nextParam: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!nextParam) return fallback;
  const trimmed = nextParam.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  return fallback;
}
