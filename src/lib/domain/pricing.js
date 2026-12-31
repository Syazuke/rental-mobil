export const CONTACT_PRICE = "Hubungi kami";
export const MIN_RENTAL_HOURS = 12;
export const DURATION_UNITS = ["hour", "day", "month", "year"];

const PERIOD_LABEL = {
  hour: "jam",
  day: "hari",
  month: "bulan",
  year: "tahun",
};

const PRICE_FIELD = {
  hour: "hourly_price",
  day: "price",
  month: "monthly_price",
  year: "yearly_price",
};

const FALLBACK_DAYS = {
  day: 1,
  month: 30,
  year: 365,
};

export function positiveInt(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.round(num);
}

export function formatTarif(value) {
  const amount = positiveInt(value);
  return amount > 0 ? `Rp ${amount.toLocaleString("id-ID")}` : CONTACT_PRICE;
}

export function priceLabel(price, period = "hari") {
  const amount = positiveInt(price);
  return amount > 0 ? `± Rp ${amount.toLocaleString("id-ID")}/${period}` : CONTACT_PRICE;
}

export function normalizeDurationUnit(value) {
  return DURATION_UNITS.includes(value) ? value : "day";
}

export function durationPeriod(value) {
  return PERIOD_LABEL[normalizeDurationUnit(value)];
}

export function durationText(value, quantity) {
  const qty = positiveInt(quantity) || 1;
  return `${qty} ${durationPeriod(value)}`;
}

export function unitPriceField(durationUnit) {
  return PRICE_FIELD[normalizeDurationUnit(durationUnit)];
}

export function unitPriceFor(unit, durationUnit) {
  return positiveInt(unit?.[unitPriceField(durationUnit)]);
}

export function computeBookingPrice({
  unit = {},
  tariffs = {},
  durationUnit = "day",
  durationValue = 0,
  durationDays = null,
  addon = "none",
} = {}) {
  const kind = normalizeDurationUnit(durationUnit);
  const isHourly = kind === "hour";
  const qty = Math.max(1, Math.round(Number(durationValue) || 0) || 1);
  const serviceType = String(unit?.service_type || "").trim();
  const driverIncluded = serviceType === "Dengan Supir";

  const rentalRate = unitPriceFor(unit, kind);
  const rentalKnown = rentalRate > 0;
  const rentalFee = rentalKnown ? rentalRate * qty : 0;

  const deliverySelected = addon === "delivery";
  const deliveryRate = positiveInt(tariffs?.delivery_fee);
  const deliveryKnown = !deliverySelected || deliveryRate > 0;
  const deliveryFee = deliverySelected ? deliveryRate : 0;

  const driverIncludedApplied = addon === "driver" && driverIncluded;
  const driverAddonSelected = addon === "driver" && !driverIncluded;
  const driverRate = positiveInt(tariffs?.driver_fee);
  const driverDays = isHourly
    ? 0
    : kind === "day"
      ? qty
      : positiveInt(durationDays) || qty * FALLBACK_DAYS[kind];
  const driverKnown =
    driverIncludedApplied ||
    !driverAddonSelected ||
    (!isHourly && driverRate > 0);
  const driverFee = driverAddonSelected && !isHourly ? driverRate * driverDays : 0;

  // Deposit adalah jaminan yang dikembalikan: ditampilkan terpisah, tidak masuk total sewa.
  // Nilai 0 berarti tanpa deposit.
  const depositFee = positiveInt(tariffs?.deposit_amount);

  const complete = rentalKnown && deliveryKnown && driverKnown;
  const addonFee = deliveryFee + driverFee;
  const total = complete ? rentalFee + deliveryFee + driverFee : null;

  return {
    durationUnit: kind,
    durationLabel: durationText(kind, qty),
    isHourly,
    durationValue: qty,
    rentalRate,
    rentalFee,
    rentalKnown,
    deliverySelected,
    deliveryRate,
    deliveryFee,
    deliveryKnown,
    driverIncluded,
    driverIncludedApplied,
    driverAddonSelected,
    driverRate,
    driverDays,
    driverFee,
    driverKnown,
    depositFee,
    addonFee,
    total,
    complete,
  };
}
