import { slugify } from "../utils/slug.js";

export function parseJsonArray(value) {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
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
