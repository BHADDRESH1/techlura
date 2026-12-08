const ALLOWED_TAGS = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "blockquote",
  "code",
  "a",
  "div",
]);

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

/**
 * Strips scripts, inline event handlers, styles, and disallowed tags from admin rich-text guidelines HTML.
 */
export function sanitizeGuidelineHtml(rawHtml: string): string {
  if (!rawHtml) return "";

  let cleaned = rawHtml
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  cleaned = cleaned.replace(
    /<(\/?)([a-zA-Z0-9]+)([^>]*)>/g,
    (full, slash: string, tagRaw: string, attrs: string) => {
      const tag = tagRaw.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return "";
      if (slash) return `</${tag}>`;

      if (tag === "a") {
        const hrefMatch = attrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
        const href = (hrefMatch?.[1] || hrefMatch?.[2] || "").trim();
        if (href.startsWith("https://") || href.startsWith("http://")) {
          const escapedHref = href.replace(/"/g, "&quot;");
          return `<a href="${escapedHref}" target="_blank" rel="noopener noreferrer">`;
        }
        return "<a>";
      }

      if (tag === "br") return "<br />";
      return `<${tag}>`;
    }
  );

  return cleaned.trim();
}

export interface GuidelinePdfBlock {
  kind: "heading" | "subheading" | "bullet" | "numbered" | "paragraph";
  text: string;
  index?: number;
}

/**
 * Converts rich-text HTML into clean structured text blocks for PDF generation.
 */
export function parseGuidelineBlocks(html: string): GuidelinePdfBlock[] {
  const safe = sanitizeGuidelineHtml(html)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/\r\n/g, "\n");

  const blocks: GuidelinePdfBlock[] = [];
  let inOrdered = false;
  let orderedCounter = 0;

  const tokenRegex = /<\/?(h1|h2|h3|h4|p|div|li|ul|ol|blockquote)[^>]*>/gi;
  const parts = safe.split(tokenRegex);

  // Use structured block scanning so nested bold/italic inside tags preserve plain readable text
  let pos = 0;
  const tagMatcher = /<(\/?)(h1|h2|h3|h4|p|div|li|ul|ol|blockquote)[^>]*>/gi;
  let currentTag: string | null = null;
  let buffer = "";

  const flushBuffer = (tag: string | null) => {
    const plain = decodeEntities(buffer.replace(/<[^>]+>/g, ""))
      .replace(/[ \t]+/g, " ")
      .trim();
    buffer = "";
    if (!plain) return;

    if (tag === "h1" || tag === "h2") {
      blocks.push({ kind: "heading", text: plain });
    } else if (tag === "h3" || tag === "h4") {
      blocks.push({ kind: "subheading", text: plain });
    } else if (tag === "li") {
      if (inOrdered) {
        orderedCounter += 1;
        blocks.push({ kind: "numbered", text: plain, index: orderedCounter });
      } else {
        blocks.push({ kind: "bullet", text: plain });
      }
    } else {
      for (const line of plain.split("\n")) {
        const trimmed = line.trim();
        if (trimmed) blocks.push({ kind: "paragraph", text: trimmed });
      }
    }
  };

  let match: RegExpExecArray | null;
  while ((match = tagMatcher.exec(safe)) !== null) {
    buffer += safe.slice(pos, match.index);
    pos = match.index + match[0].length;
    const isClose = match[1] === "/";
    const tag = match[2].toLowerCase();

    if (tag === "ol") {
      flushBuffer(currentTag);
      inOrdered = !isClose;
      if (!isClose) orderedCounter = 0;
      currentTag = null;
    } else if (tag === "ul") {
      flushBuffer(currentTag);
      inOrdered = false;
      currentTag = null;
    } else if (!isClose) {
      flushBuffer(currentTag);
      currentTag = tag;
    } else {
      flushBuffer(currentTag || tag);
      currentTag = null;
    }
  }

  buffer += safe.slice(pos);
  flushBuffer(currentTag);
  void parts;

  return blocks;
}
