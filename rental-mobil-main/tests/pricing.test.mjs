import test from "node:test";
import assert from "node:assert/strict";
import {
  CONTACT_PRICE,
  computeBookingPrice,
  formatTarif,
  positiveInt,
  priceLabel,
} from "../src/lib/domain/pricing.js";

const unit = {
  unit_name: "Honda Brio",
  price: 350000,
  hourly_price: 50000,
  service_type: "Lepas Kunci",
};

const tariffs = {
  delivery_fee: 75000,
  driver_fee: 150000,
  deposit_amount: 500000,
};

test("harga kosong atau nol tampil Hubungi kami", () => {
  assert.equal(formatTarif(0), CONTACT_PRICE);
  assert.equal(formatTarif(""), CONTACT_PRICE);
  assert.equal(formatTarif(-10), CONTACT_PRICE);
  assert.equal(formatTarif(350000), "Rp 350.000");
  assert.equal(priceLabel(0), CONTACT_PRICE);
  assert.equal(priceLabel(null), CONTACT_PRICE);
  assert.equal(priceLabel(350000), "± Rp 350.000/hari");
  assert.equal(positiveInt("120000"), 120000);
  assert.equal(positiveInt(0), 0);
});

test("menghitung rincian biaya harian tanpa tambahan", () => {
  const result = computeBookingPrice({
    unit,
    tariffs,
    durationUnit: "day",
    durationValue: 2,
    addon: "none",
  });
  assert.equal(result.rentalFee, 700000);
  assert.equal(result.deliveryFee, 0);
  assert.equal(result.driverFee, 0);
  assert.equal(result.depositFee, 500000);
  assert.equal(result.addonFee, 0);
  assert.equal(result.total, 700000);
  assert.equal(result.complete, true);
});

test("menghitung antar-jemput dan supir harian", () => {
  const delivery = computeBookingPrice({
    unit,
    tariffs,
    durationUnit: "day",
    durationValue: 3,
    addon: "delivery",
  });
  assert.equal(delivery.deliveryFee, 75000);
  assert.equal(delivery.total, 350000 * 3 + 75000);

  const driver = computeBookingPrice({
    unit,
    tariffs,
    durationUnit: "day",
    durationValue: 2,
    addon: "driver",
  });
  assert.equal(driver.driverFee, 300000);
  assert.equal(driver.addonFee, 300000);
  assert.equal(driver.total, 350000 * 2 + 300000);
});

test("supir sudah termasuk untuk unit Dengan Supir", () => {
  const result = computeBookingPrice({
    unit: { ...unit, service_type: "Dengan Supir" },
    tariffs,
    durationUnit: "day",
    durationValue: 2,
    addon: "driver",
  });
  assert.equal(result.driverIncluded, true);
  assert.equal(result.driverFee, 0);
  assert.equal(result.complete, true);
  assert.equal(result.total, 350000 * 2);
});

test("tarif kosong membuat komponen dan total belum bisa dihitung", () => {
  const noDelivery = computeBookingPrice({
    unit,
    tariffs: { ...tariffs, delivery_fee: 0 },
    durationUnit: "day",
    durationValue: 1,
    addon: "delivery",
  });
  assert.equal(noDelivery.deliveryKnown, false);
  assert.equal(noDelivery.total, null);

  const noRental = computeBookingPrice({
    unit: { ...unit, price: 0 },
    tariffs,
    durationUnit: "day",
    durationValue: 1,
  });
  assert.equal(noRental.rentalKnown, false);
  assert.equal(noRental.total, null);
});

test("menghitung sewa per jam dan supir per jam menunggu konfirmasi", () => {
  const hourly = computeBookingPrice({
    unit,
    tariffs,
    durationUnit: "hour",
    durationValue: 4,
    addon: "none",
  });
  assert.equal(hourly.rentalFee, 200000);
  assert.equal(hourly.total, 200000);

  const hourlyDriver = computeBookingPrice({
    unit,
    tariffs,
    durationUnit: "hour",
    durationValue: 4,
    addon: "driver",
  });
  assert.equal(hourlyDriver.driverKnown, false);
  assert.equal(hourlyDriver.total, null);
});

test("deposit tidak masuk total, dan deposit 0 tetap menghasilkan total", () => {
  const dengan = computeBookingPrice({ unit, tariffs, durationUnit: "day", durationValue: 2 });
  const tanpa = computeBookingPrice({ unit, tariffs: { ...tariffs, deposit_amount: 0 }, durationUnit: "day", durationValue: 2 });
  assert.equal(dengan.total, unit.price * 2);
  assert.equal(dengan.depositFee, tariffs.deposit_amount);
  assert.equal(tanpa.total, unit.price * 2);
  assert.equal(tanpa.complete, true);
});
