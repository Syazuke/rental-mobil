export const CONTACT_PRICE = "Hubungi kami";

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

export function computeBookingPrice({
  unit = {},
  tariffs = {},
  durationUnit = "day",
  durationValue = 0,
  addon = "none",
} = {}) {
  const isHourly = durationUnit === "hour";
  const qty = Math.max(1, Math.round(Number(durationValue) || 0) || 1);
  const serviceType = String(unit?.service_type || "").trim();
  const driverIncluded = serviceType === "Dengan Supir";

  const rentalRate = positiveInt(isHourly ? unit?.hourly_price : unit?.price);
  const rentalKnown = rentalRate > 0;
  const rentalFee = rentalKnown ? rentalRate * qty : 0;

  const deliverySelected = addon === "delivery";
  const deliveryRate = positiveInt(tariffs?.delivery_fee);
  const deliveryKnown = !deliverySelected || deliveryRate > 0;
  const deliveryFee = deliverySelected ? deliveryRate : 0;

  const driverIncludedApplied = addon === "driver" && driverIncluded;
  const driverAddonSelected = addon === "driver" && !driverIncluded;
  const driverRate = positiveInt(tariffs?.driver_fee);
  const driverKnown =
    driverIncludedApplied ||
    !driverAddonSelected ||
    (!isHourly && driverRate > 0);
  const driverFee = driverAddonSelected && !isHourly ? driverRate * qty : 0;

  // Deposit adalah jaminan yang dikembalikan: ditampilkan terpisah, tidak masuk total sewa.
  // Nilai 0 berarti tanpa deposit.
  const depositFee = positiveInt(tariffs?.deposit_amount);

  const complete = rentalKnown && deliveryKnown && driverKnown;
  const addonFee = deliveryFee + driverFee;
  const total = complete ? rentalFee + deliveryFee + driverFee : null;

  return {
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
    driverFee,
    driverKnown,
    depositFee,
    addonFee,
    total,
    complete,
  };
}
