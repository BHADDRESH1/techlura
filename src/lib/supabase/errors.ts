export interface ClassifiedSupabaseError {
  status: number;
  message: string;
  code: string | null;
  isNetworkError: boolean;
}

const NETWORK_CODES = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ENOTFOUND",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_SOCKET",
]);

function extractCauseCode(err: unknown): string | null {
  if (!err || typeof err !== "object") return null;
  const record = err as Record<string, unknown>;
  if (typeof record.code === "string" && record.code) return record.code;
  if (record.cause && typeof record.cause === "object") {
    const cause = record.cause as Record<string, unknown>;
    if (typeof cause.code === "string" && cause.code) return cause.code;
  }
  return null;
}

export function classifySupabaseError(
  err: unknown,
  context: string,
  fallbackMessage = "Unexpected authentication or database error."
): ClassifiedSupabaseError {
  const rawMessage =
    err instanceof Error
      ? err.message
      : err && typeof err === "object" && "message" in err
        ? String((err as { message: unknown }).message)
        : String(err || "");

  const code = extractCauseCode(err);
  const lower = rawMessage.toLowerCase();

  const isNetworkError =
    (code !== null && (NETWORK_CODES.has(code) || code.startsWith("CERT_"))) ||
    lower.includes("fetch failed") ||
    lower.includes("econnreset") ||
    lower.includes("enotfound") ||
    lower.includes("etimedout") ||
    lower.includes("network") ||
    lower.includes("aborted");

  if (isNetworkError) {
    console.error(
      `[${context}] Supabase network/TLS failure:`,
      code || "FETCH_FAILED",
      rawMessage
    );
    const detail = code ? ` (${code})` : "";
    return {
      status: 503,
      code: code || "FETCH_FAILED",
      isNetworkError: true,
      message: `Unable to reach the Supabase server${detail}. Please check your internet connection or network/firewall settings and try again.`,
    };
  }

  if (
    lower.includes("already registered") ||
    lower.includes("already exists") ||
    lower.includes("user already") ||
    code === "23505"
  ) {
    return {
      status: 409,
      code,
      isNetworkError: false,
      message:
        "An account with this email address already exists. Please sign in instead.",
    };
  }

  console.error(`[${context}] Supabase error:`, code || "ERR", rawMessage);

  return {
    status: 400,
    code,
    isNetworkError: false,
    message: rawMessage || fallbackMessage,
  };
}
