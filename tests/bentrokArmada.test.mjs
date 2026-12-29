import test from "node:test";
import assert from "node:assert/strict";
import { findFleetConflict } from "../src/lib/domain/guards.js";

const book = (id, start, end, status = "Confirmed") => ({ booking_id: id, unit_id: "U1", booking_status: status, start_date: "2030-01-01", start_time: start, end_date: "2030-01-01", end_time: end, history: [] });
const wanted = book("B", "10:00", "14:00", "Pending");
const car = { ownership: "Milik" };

test("bentrok hanya bila semua armada terpakai", () => {
  const others = [book("A", "09:00", "12:00")];
  assert.equal(findFleetConflict(others, wanted, { vehicles: [car] }).booking_id, "A");
  assert.equal(findFleetConflict(others, wanted, { vehicles: [car, car] }), null);
});

test("jam yang tidak bertumpuk bukan bentrok", () => {
  assert.equal(findFleetConflict([book("A", "07:00", "10:00")], wanted, { vehicles: [car] }), null);
});
