import DOMPurify from "isomorphic-dompurify";

export function stripHtml(input: string | null | undefined): string {
  if (!input) return "";
  const clean = DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
  return clean.replace(/\s+/g, " ").trim();
}

export function sanitizePlainText(input: string | null | undefined, maxLength = 4000): string {
  return stripHtml(input).slice(0, maxLength);
}

export function sanitizeUrl(input: string | null | undefined): string | undefined {
  if (!input) return undefined;
  const value = stripHtml(input);
  try {
    const url = new URL(value);
    if (url.protocol === "http:" || url.protocol === "https:") return url.toString();
    return undefined;
  } catch {
    return undefined;
  }
}
