import test from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

const root = new URL("../src/", import.meta.url).href;
register("data:text/javascript," + encodeURIComponent(`
export async function resolve(s, c, next) {
  if (s.startsWith("@/")) return next(new URL(s.slice(2) + ".js", ${JSON.stringify(root)}).href, c);
  return next(s, c);
}`));

const {
  DURATION_UNITS,
  MIN_RENTAL_HOURS,
  computeBookingPrice,
  durationText,
  normalizeDurationUnit,
  unitPriceFor,
} = await import("../src/lib/domain/pricing.js");
const { durationLabel } = await import("../src/lib/domain/rental.js");
const {
  addMonthsISO,
  addYearsISO,
  calendarMonthsBetween,
  calendarYearsBetween,
} = await import("../src/lib/utils/format.js");

const unit = {
  unit_name: "Honda Brio",
  price: 350000,
  hourly_price: 50000,
  monthly_price: 5000000,
  yearly_price: 50000000,
  service_type: "Lepas Kunci",
};

const tariffs = {
  delivery_fee: 75000,
  driver_fee: 150000,
  deposit_amount: 500000,
};

test("empat tipe waktu sewa dikenali dan minimal 12 jam", () => {
  assert.deepEqual(DURATION_UNITS, ["hour", "day", "month", "year"]);
  assert.equal(MIN_RENTAL_HOURS, 12);
  assert.equal(normalizeDurationUnit("hour"), "hour");
  assert.equal(normalizeDurationUnit("day"), "day");
  assert.equal(normalizeDurationUnit("month"), "month");
  assert.equal(normalizeDurationUnit("year"), "year");
  assert.equal(normalizeDurationUnit("lain"), "day");
  assert.equal(durationText("hour", 12), "12 jam");
  assert.equal(durationText("day", 2), "2 hari");
  assert.equal(durationText("month", 3), "3 bulan");
  assert.equal(durationText("year", 1), "1 tahun");
});

test("label durasi mengikuti tipe bulan dan tahun", () => {
  assert.equal(durationLabel({ duration_unit: "hour", duration_value: 12 }), "12 jam");
  assert.equal(durationLabel({ duration_unit: "day", duration_value: 2 }), "2 hari");
  assert.equal(durationLabel({ duration_unit: "month", duration_value: 3 }), "3 bulan");
  assert.equal(durationLabel({ duration_unit: "year", duration_value: 2 }), "2 tahun");
  assert.equal(durationLabel({ duration_value: 4 }), "4 hari");
});

test("harga unit dipilih sesuai tipe waktu sewa", () => {
  assert.equal(unitPriceFor(unit, "hour"), 50000);
  assert.equal(unitPriceFor(unit, "day"), 350000);
  assert.equal(unitPriceFor(unit, "month"), 5000000);
  assert.equal(unitPriceFor(unit, "year"), 50000000);
});

test("perhitungan bulanan memakai tarif bulanan dan supir per hari aktual", () => {
  const result = computeBookingPrice({
    unit,
    tariffs,
    durationUnit: "month",
    durationValue: 2,
    durationDays: 61,
    addon: "driver",
  });
  assert.equal(result.rentalRate, 5000000);
  assert.equal(result.rentalFee, 10000000);
  assert.equal(result.driverDays, 61);
  assert.equal(result.driverFee, 150000 * 61);
  assert.equal(result.total, 10000000 + 150000 * 61);
  assert.equal(result.complete, true);
});

test("perhitungan tahunan memakai tarif tahunan", () => {
  const result = computeBookingPrice({
    unit,
    tariffs,
    durationUnit: "year",
    durationValue: 1,
    durationDays: 365,
    addon: "driver",
  });
  assert.equal(result.rentalRate, 50000000);
  assert.equal(result.rentalFee, 50000000);
  assert.equal(result.driverFee, 150000 * 365);
  assert.equal(result.total, 50000000 + 150000 * 365);
});

test("tarif bulanan atau tahunan yang kosong membuat total belum bisa dihitung", () => {
  for (const durationUnit of ["month", "year"]) {
    const result = computeBookingPrice({
      unit: { ...unit, monthly_price: 0, yearly_price: 0 },
      tariffs,
      durationUnit,
      durationValue: 1,
    });
    assert.equal(result.rentalKnown, false);
    assert.equal(result.total, null);
  }
});

test("tanggal paket bulanan dan tahunan menghormati akhir bulan", () => {
  assert.equal(addMonthsISO("2027-01-31", 1), "2027-02-28");
  assert.equal(addMonthsISO("2028-01-31", 1), "2028-02-29");
  assert.equal(addMonthsISO("2027-03-31", 1), "2027-04-30");
  assert.equal(addYearsISO("2028-02-29", 1), "2029-02-28");
  assert.equal(calendarMonthsBetween("2027-01-31", "2027-02-28"), 1);
  assert.equal(calendarMonthsBetween("2027-01-15", "2027-04-15"), 3);
  assert.equal(calendarMonthsBetween("2027-01-15", "2027-04-14"), 2);
  assert.equal(calendarYearsBetween("2027-01-01", "2030-01-01"), 3);
  assert.equal(calendarYearsBetween("2027-01-01", "2029-12-31"), 2);
});
