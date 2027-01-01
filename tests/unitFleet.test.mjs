import test from "node:test";
import assert from "node:assert/strict";
import { summarizeUnitFleet } from "../src/features/admin/units/unitFleet.js";

test("meringkas armada unit tanpa kendaraan", () => {
  assert.deepEqual(summarizeUnitFleet({ unit_id: "UNT-001" }), {
    count: 0,
    plates: [],
    maintenanceCount: 0,
  });
  assert.deepEqual(summarizeUnitFleet({ vehicles: [] }), {
    count: 0,
    plates: [],
    maintenanceCount: 0,
  });
});

test("menghitung kendaraan, plat, dan yang sedang di bengkel", () => {
  const summary = summarizeUnitFleet({
    vehicles: [
      { plate: "B 1234 ABC", maintenance: 0 },
      { plate: "D 5678 EF", maintenance: 1 },
      { plate: "", maintenance: "1" },
    ],
  });
  assert.equal(summary.count, 3);
  assert.deepEqual(summary.plates, ["B 1234 ABC", "D 5678 EF"]);
  assert.equal(summary.maintenanceCount, 2);
});
