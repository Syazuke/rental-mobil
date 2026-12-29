import test from "node:test";
import assert from "node:assert/strict";
import {
  collectServiceTypes,
  getVehicleGroup,
  matchesSeatFilter,
  matchesServiceType,
} from "../src/features/kendaraan/kendaraanFilters.js";

test("memisahkan mobil dan motor berdasarkan nama kategori", () => {
  assert.equal(getVehicleGroup("Motor"), "motor");
  assert.equal(getVehicleGroup("Motor Bebek"), "motor");
  assert.equal(getVehicleGroup("MPV"), "mobil");
  assert.equal(getVehicleGroup("SUV"), "mobil");
  assert.equal(getVehicleGroup(""), "mobil");
});

test("memfilter kapasitas kursi", () => {
  assert.equal(matchesSeatFilter(2, "all"), true);
  assert.equal(matchesSeatFilter(2, "2"), true);
  assert.equal(matchesSeatFilter(5, "2"), false);
  assert.equal(matchesSeatFilter(5, "3-5"), true);
  assert.equal(matchesSeatFilter(7, "6-7"), true);
  assert.equal(matchesSeatFilter(9, "8+"), true);
  assert.equal(matchesSeatFilter(3, "8+"), false);
});

test("mengumpulkan dan mencocokkan jenis layanan", () => {
  const options = collectServiceTypes([
    { service_type: "Lepas Kunci" },
    { service_type: "Lepas Kunci / Dengan Supir" },
    { service_type: "Dengan Supir" },
  ]);
  assert.deepEqual(options.sort(), ["Dengan Supir", "Lepas Kunci"]);
  assert.equal(matchesServiceType("Lepas Kunci / Dengan Supir", "Lepas Kunci"), true);
  assert.equal(matchesServiceType("Dengan Supir", "Lepas Kunci"), false);
  assert.equal(matchesServiceType("", "all"), true);
});
