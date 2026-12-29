export const DEFAULT_SITE_URL = "http://localhost:3000";

export function normalizeSiteUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return DEFAULT_SITE_URL;
  try {
    const url = new URL(raw);
    const pathname = url.pathname.replace(/\/+$/, "");
    return `${url.origin}${pathname}`;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function getSiteUrl() {
  return normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
}

export function toAbsoluteUrl(path, baseUrl = getSiteUrl()) {
  const raw = String(path || "/");
  if (/^https?:\/\//i.test(raw)) return raw;
  const base = normalizeSiteUrl(baseUrl);
  return `${base}/${raw.replace(/^\/+/, "")}`;
}
