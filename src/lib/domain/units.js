import { slugify } from "../utils/slug.js";

const AC_ON_VALUES = new Set(["ya", "y", "yes", "ada", "ac", "true", "1", "on"]);

export function parseJsonArray(value) {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function hasAc(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  return AC_ON_VALUES.has(String(value ?? "").trim().toLowerCase());
}

export function acLabel(value) {
  return hasAc(value) ? "AC" : "Non-AC";
}

export function mapUnitRow(row) {
  if (!row) return null;
  return {
    ...row,
    price: Number(row.price) || 0,
    hourly_price: Number(row.hourly_price) || 0,
    monthly_price: Number(row.monthly_price) || 0,
    yearly_price: Number(row.yearly_price) || 0,
    active: Boolean(Number(row.active)),
    slug: String(row.slug || "").trim() || slugify(row.unit_name),
    features: parseJsonArray(row.features),
    images: parseJsonArray(row.images),
  };
}

export function toPublicUnit(row) {
  const unit = mapUnitRow(row);
  if (!unit) return null;
  const { availability_status, ...rest } = unit;
  return rest;
}
