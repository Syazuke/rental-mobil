import test from "node:test";
import assert from "node:assert/strict";
import { fitsFleet } from "../src/lib/domain/capacity.js";
import { isPartnerHistory } from "../src/lib/domain/partner.js";

const slot = (start, end, plate = "") => ({ start: `2027-02-${start} 08:00`, end: `2027-02-${end} 08:00`, plate });

test("pilihan rekanan gugur setelah booking dipulihkan", () => {
  const history = [{ status: "Confirmed", partner: true }, { status: "Cancelled" }];
  assert.equal(isPartnerHistory(history), true);
  assert.equal(isPartnerHistory([...history, { status: "Pending" }]), false);
  assert.equal(isPartnerHistory([...history, { status: "Pending" }, { status: "Confirmed" }]), false);
});

test("dua sewa berurutan cukup memakai satu mobil", () => {
  assert.equal(fitsFleet(slot("01", "07"), [slot("01", "02"), slot("05", "07")], ["Z1", "Z2"]), true);
});

test("plat yang sudah dipilih tetap dihormati", () => {
  assert.equal(fitsFleet(slot("01", "07"), [slot("01", "02", "Z1"), slot("05", "07", "Z2")], ["Z1", "Z2"]), false);
  assert.equal(fitsFleet(slot("01", "03", "Z1"), [slot("02", "04", "Z1")], ["Z1", "Z2"]), false);
});

test("sewa yang terkait tidak langsung ikut diperhitungkan", () => {
  const others = [slot("03", "06"), slot("05", "08", "Z2")];
  assert.equal(fitsFleet(slot("01", "04"), others, ["Z1", "Z2"]), true);
  assert.equal(fitsFleet(slot("01", "04"), [...others, slot("07", "09", "Z1")], ["Z1", "Z2"]), true);
});
