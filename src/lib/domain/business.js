export const MONEY_FIELDS = ["delivery_fee", "driver_fee", "deposit_amount"];

export const BUSINESS_FIELDS = [
  "business_name",
  "tagline",
  "subtitle",
  "phone",
  "wa_number",
  "owner_wa",
  "email",
  "address",
  "hours",
  "service_area",
  "description",
  "bank_name",
  "bank_account",
  "bank_holder",
  "payment_other",
  ...MONEY_FIELDS,
];

const MONEY_SET = new Set(MONEY_FIELDS);

export function parseMoney(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(1000000000, Math.round(num));
}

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
      MONEY_SET.has(field)
        ? parseMoney(parsed?.[field])
        : typeof parsed?.[field] === "string"
          ? parsed[field]
          : "",
    ]),
  );
}

export function serializeBusinessData(input = {}) {
  return Object.fromEntries(
    BUSINESS_FIELDS.map((field) => [
      field,
      MONEY_SET.has(field)
        ? parseMoney(input?.[field])
        : String(input?.[field] ?? "").trim().slice(0, 1000),
    ]),
  );
}
