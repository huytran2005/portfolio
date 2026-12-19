const EXTERNAL_OR_SPECIAL_RE = /^(https?:|mailto:|tel:|data:|#)/i;

const RAW_BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (process.env.NODE_ENV === "production" ? "/portfolio" : "");

export const BASE_PATH =
  RAW_BASE_PATH && RAW_BASE_PATH !== "/"
    ? `/${RAW_BASE_PATH.replace(/^\/+|\/+$/g, "")}`
    : "";

/**
 * Resolves a static asset path (images/, files/, or CMS public/... path)
 * against the configured GitHub Pages basePath while leaving external URLs intact.
 */
export function withBasePath(rawPath: string): string {
  const trimmed = rawPath.trim();
  if (!trimmed) return "";
  if (EXTERNAL_OR_SPECIAL_RE.test(trimmed)) return trimmed;

  const normalized = trimmed
    .replace(/^\/+/, "")
    .replace(/^public\//i, "");

  return `${BASE_PATH}/${normalized}`;
}
