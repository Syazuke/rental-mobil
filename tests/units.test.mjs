import test from "node:test";
import assert from "node:assert/strict";
import {
  acLabel,
  hasAc,
  mapUnitRow,
  parseJsonArray,
  toPublicUnit,
} from "../src/lib/domain/units.js";

test("mengurai daftar JSON dengan aman", () => {
  assert.deepEqual(parseJsonArray('["AC","Audio USB"]'), ["AC", "Audio USB"]);
  assert.deepEqual(parseJsonArray(["ABS"]), ["ABS"]);
  assert.deepEqual(parseJsonArray("bukan json"), []);
  assert.deepEqual(parseJsonArray(null), []);
});

test("memberi label AC hanya untuk unit yang ber-AC", () => {
  for (const value of ["Ya", "ya", "AC", "true", 1, true]) {
    assert.equal(hasAc(value), true);
    assert.equal(acLabel(value), "AC");
  }
  for (const value of ["Tidak", "", null, undefined, "Non-AC", "0", 0, false]) {
    assert.equal(hasAc(value), false);
    assert.equal(acLabel(value), "Non-AC");
  }
});

test("menormalkan baris unit dari database", () => {
  const unit = mapUnitRow({
    unit_id: "UNT-010",
    unit_name: "Honda Brio",
    price: "300000",
    active: 1,
    features: '["AC","Audio"]',
    images: '["/images/units/honda-brio.webp"]',
    availability_status: "rented",
  });

  assert.equal(unit.active, true);
  assert.equal(unit.price, 300000);
  assert.equal(unit.hourly_price, 0);
  assert.equal(unit.monthly_price, 0);
  assert.equal(unit.yearly_price, 0);
  assert.deepEqual(unit.features, ["AC", "Audio"]);
  assert.deepEqual(unit.images, ["/images/units/honda-brio.webp"]);
  assert.equal(unit.slug, "honda-brio");
  assert.equal(mapUnitRow(null), null);
});

test("menghapus status ketersediaan dari unit publik", () => {
  const unit = toPublicUnit({
    unit_id: "UNT-010",
    unit_name: "Honda Brio",
    slug: "honda-brio",
    price: 300000,
    active: 1,
    availability_status: "rented",
    features: "[]",
    images: "[]",
  });

  assert.equal("availability_status" in unit, false);
  assert.equal(unit.active, true);
  assert.equal(unit.slug, "honda-brio");
  assert.equal(toPublicUnit(null), null);
});
