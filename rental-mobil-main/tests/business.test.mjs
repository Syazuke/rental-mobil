import test from "node:test";
import assert from "node:assert/strict";
import {
  BUSINESS_FIELDS,
  parseBusinessData,
  parseMoney,
  serializeBusinessData,
} from "../src/lib/domain/business.js";

test("mengurai tarif bisnis numerik dari JSON", () => {
  const data = parseBusinessData(
    JSON.stringify({
      business_name: "cv.arshakarentcar",
      delivery_fee: "75000",
      driver_fee: 150000,
      deposit_amount: "500000",
    }),
  );
  assert.equal(data.business_name, "cv.arshakarentcar");
  assert.equal(data.delivery_fee, 75000);
  assert.equal(data.driver_fee, 150000);
  assert.equal(data.deposit_amount, 500000);
});

test("tarif kosong atau tidak valid menjadi 0", () => {
  const data = parseBusinessData(
    JSON.stringify({
      delivery_fee: "",
      driver_fee: "abc",
      deposit_amount: -5,
    }),
  );
  assert.equal(data.delivery_fee, 0);
  assert.equal(data.driver_fee, 0);
  assert.equal(data.deposit_amount, 0);
  assert.equal(parseMoney("125000.4"), 125000);
  assert.equal(parseMoney(null), 0);
});

test("menyimpan semua field bisnis termasuk tarif", () => {
  const stored = serializeBusinessData({
    business_name: " cv.arshakarentcar ",
    delivery_fee: "75000",
    driver_fee: "",
    deposit_amount: 500000,
  });
  for (const field of BUSINESS_FIELDS) {
    assert.equal(Object.hasOwn(stored, field), true);
  }
  assert.equal(stored.business_name, "cv.arshakarentcar");
  assert.equal(stored.delivery_fee, 75000);
  assert.equal(stored.driver_fee, 0);
  assert.equal(stored.deposit_amount, 500000);
});
