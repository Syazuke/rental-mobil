import { test } from "node:test";
import assert from "node:assert/strict";
const { lateFee } = await import("../src/lib/domain/lateFee.js");

const sewa = { booking_status: "Confirmed", picked_up_at: "x", end_date: "2027-01-02", end_time: "08:00", duration_unit: "day", unit_price_snapshot: 350000 };
const pada = (jam) => new Date(`2027-01-02T${jam}:00+07:00`);

test("toleransi 1 jam, lalu 10% per jam berjalan", () => {
  for (const [jam, hours, fee] of [["07:00", 0, 0], ["09:00", 0, 0], ["09:01", 1, 35000], ["10:00", 1, 35000], ["10:01", 2, 70000], ["14:00", 5, 175000]]) {
    assert.deepEqual(lateFee(sewa, null, pada(jam)), { hours, fee }, jam);
  }
});

test("kendaraan belum diserahkan tidak didenda", () => {
  assert.equal(lateFee({ ...sewa, picked_up_at: null }, null, pada("20:00")).fee, 0);
});

test("sewa per jam memakai tarif harian unit", () => {
  assert.equal(lateFee({ ...sewa, duration_unit: "hour", unit_price_snapshot: 40000 }, { price: 300000 }, pada("10:00")).fee, 30000);
});
