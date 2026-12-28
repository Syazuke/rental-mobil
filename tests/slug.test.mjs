import test from "node:test";
import assert from "node:assert/strict";
import { isLegacyUnitId, slugify, uniqueSlug } from "../src/lib/utils/slug.js";

test("membuat slug URL yang aman dan konsisten", () => {
  assert.equal(slugify("Toyota Fortuner"), "toyota-fortuner");
  assert.equal(slugify("Pickup & Niaga"), "pickup-dan-niaga");
  assert.equal(slugify("  Honda BR-V / 2024  "), "honda-br-v-2024");
  assert.equal(slugify("Daihatsu Granmax (Blind Van)"), "daihatsu-granmax-blind-van");
  assert.equal(slugify(""), "");
  assert.equal(slugify(null), "");
});

test("membuat slug unik ketika sudah dipakai", () => {
  assert.equal(uniqueSlug("honda-brio", []), "honda-brio");
  assert.equal(uniqueSlug("honda-brio", ["honda-brio"]), "honda-brio-2");
  assert.equal(uniqueSlug("honda-brio", ["honda-brio", "honda-brio-2"]), "honda-brio-3");
  assert.equal(uniqueSlug("", []), "unit");
});

test("mengenali ID unit lama", () => {
  assert.equal(isLegacyUnitId("UNT-012"), true);
  assert.equal(isLegacyUnitId("unt-001"), true);
  assert.equal(isLegacyUnitId("honda-brio"), false);
  assert.equal(isLegacyUnitId(""), false);
});
