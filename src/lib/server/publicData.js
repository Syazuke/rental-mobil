import { cache } from "react";
import { query } from "@/lib/server/db";
import { toPublicUnit } from "@/lib/domain/units";

const BUSINESS_FIELDS = [
  "business_name",
  "tagline",
  "subtitle",
  "phone",
  "wa_number",
  "email",
  "address",
  "hours",
  "service_area",
  "description",
  "bank_name",
  "bank_account",
  "bank_holder",
  "payment_other",
];

export function parseBusinessData(value) {
  let parsed = {};
  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch {
      parsed = {};
    }
  } else if (value && typeof value === "object") {
    parsed = value;
  }
  return Object.fromEntries(
    BUSINESS_FIELDS.map((field) => [
      field,
      typeof parsed?.[field] === "string" ? parsed[field] : "",
    ]),
  );
}

export const getBusiness = cache(async () => {
  const rows = await query("SELECT data FROM business_settings WHERE setting_id = 1");
  return parseBusinessData(rows[0]?.data);
});

export const getCategories = cache(async () => {
  return query(
    "SELECT category_id, category_name, description FROM categories ORDER BY category_id",
  );
});

export const getActiveUnits = cache(async () => {
  const rows = await query("SELECT * FROM units WHERE active = 1 ORDER BY unit_id");
  return rows.map(toPublicUnit).filter(Boolean);
});

export const getUnitBySlugOrId = cache(async (value) => {
  const key = String(value || "").trim();
  if (!key) return null;
  const rows = await query(
    "SELECT * FROM units WHERE (slug = ? OR unit_id = ?) AND active = 1 LIMIT 1",
    [key, key],
  );
  return toPublicUnit(rows[0]);
});

export const getPublicShellData = cache(async () => {
  const [business, categories, units] = await Promise.all([
    getBusiness(),
    getCategories(),
    getActiveUnits(),
  ]);
  return { business, categories, units };
});

export function getCategoryNameFromList(categories, categoryId) {
  return (
    (categories || []).find(
      (category) => String(category.category_id) === String(categoryId),
    )?.category_name || "Lainnya"
  );
}
