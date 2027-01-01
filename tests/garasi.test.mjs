import test from "node:test";
import assert from "node:assert/strict";
import { garageStatus, garageWarning } from "../src/lib/domain/garage.js";

const car = (plate, extra = {}) => ({ plate, ownership: "Milik", maintenance: 0, ...extra });
const order = (booking_id, extra = {}) => ({ booking_id, unit_id: "U1", booking_status: "Pending", start_date: "2027-02-01", end_date: "2027-02-03", history: [], ...extra });
const busy = order("B1", { booking_status: "Confirmed", plate_number: "Z 1" });

test("model tanpa plat sendiri dianggap tidak ada di garasi", () => {
  assert.match(garageWarning([], order("B2"), { vehicles: [] }), /belum punya plat/);
  assert.match(garageWarning([], order("B2"), { vehicles: [car("Z9", { ownership: "Rekanan" })] }), /belum punya plat/);
});

test("perawatan dihitung per plat", () => {
  const unit = { vehicles: [car("Z1", { maintenance: 1 }), car("Z2")] };
  const s = garageStatus([], order("B2"), unit);
  assert.equal(s.warning, "");
  assert.deepEqual(s.free, ["Z2"]);
  assert.match(s.note, /Z1/);
  assert.match(garageWarning([], order("B2", { plate_number: "Z 1" }), unit), /bengkel/);
});

test("semua plat terpakai atau di bengkel memberi peringatan", () => {
  assert.match(garageWarning([busy], order("B2"), { vehicles: [car("Z1")] }), /dipakai B1/);
  assert.match(garageWarning([busy], order("B2"), { vehicles: [car("Z1"), car("Z2", { maintenance: 1 })] }), /Di bengkel: Z2/);
  assert.deepEqual(garageStatus([busy], order("B2"), { vehicles: [car("Z1"), car("Z2")] }).free, ["Z2"]);
});

test("pesanan rekanan atau sudah diserahkan tidak diperingatkan", () => {
  assert.equal(garageWarning([], order("B2", { history: [{ partner: true }] }), { vehicles: [] }), "");
  assert.equal(garageWarning([], order("B2", { booking_status: "Confirmed", picked_up_at: "x" }), { vehicles: [] }), "");
});
