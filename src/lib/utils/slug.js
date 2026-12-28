export function slugify(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function uniqueSlug(value, taken = []) {
  const base = slugify(value) || "unit";
  const used = new Set((taken || []).filter(Boolean).map((item) => String(item)));
  if (!used.has(base)) return base;
  let index = 2;
  let candidate = `${base}-${index}`;
  while (used.has(candidate)) {
    index += 1;
    candidate = `${base}-${index}`;
  }
  return candidate;
}

export function isLegacyUnitId(value) {
  return /^UNT-\d+$/i.test(String(value || ""));
}
