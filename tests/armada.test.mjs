import test from "node:test";
import assert from "node:assert/strict";
import { buildBoard } from "../src/lib/domain/armada.js";

const vehicles = [{ plate: "Z 1234 AB" }, { plate: "D9999XY" }];
const rent = (o) => ({ booking_id: "A", plate_number: "Z1234AB", booking_status: "Confirmed", start_date: "2026-12-10", start_time: "08:00", end_date: "2026-12-11", end_time: "07:00", picked_up_at: null, ...o });
const board = (bookings, now = "2026-12-10 09:00", month = "2026-12") => buildBoard({ vehicles, bookings, month, now });
const state = (b, day) => b.rows[0].cells[day - 1].state;

test("booking menandai tanggal pakai saja", () => {
  const b = board([rent()]);
  assert.deepEqual([9, 10, 11, 12].map((d) => state(b, d)), ["free", "booked", "booked", "free"]);
  assert.equal(b.today.departing.length, 1);
  assert.equal(b.today.free.length, 1);
});

test("serah terima di hari yang sama bukan bentrok", () => {
  const b = board([rent(), rent({ booking_id: "B", start_date: "2026-12-11", start_time: "09:00", end_date: "2026-12-12" })]);
  assert.equal(state(b, 11), "booked");
});

test("jadwal tumpang tindih ditandai bentrok", () => {
  const b = board([rent(), rent({ booking_id: "B", start_time: "12:00" })]);
  assert.equal(state(b, 10), "conflict");
});

test("mobil belum kembali tetap terpakai dan terlambat", () => {
  const b = board([rent({ picked_up_at: "2026-12-10 08:00" })], "2026-12-13 10:00");
  assert.deepEqual([10, 11, 13, 14].map((d) => state(b, d)), ["running", "late", "late", "free"]);
  assert.equal(b.today.late.length, 1);
});

test("mobil terlambat bentrok dengan penyewa berikutnya", () => {
  const next = rent({ booking_id: "B", start_date: "2026-12-12", end_date: "2026-12-13" });
  const b = board([rent({ picked_up_at: "2026-12-10 08:00" }), next], "2026-12-12 10:00");
  assert.equal(state(b, 12), "conflict");
});

test("booking batal dan ditolak tidak memakai mobil", () => {
  const b = board([rent({ booking_status: "Cancelled" }), rent({ booking_status: "Rejected" })]);
  assert.equal(state(b, 10), "free");
});

test("sewa lintas bulan dan tahun", () => {
  const b = board([rent({ start_date: "2026-12-30", end_date: "2027-01-02" })], "2027-01-01 09:00", "2027-01");
  assert.deepEqual([1, 2, 3].map((d) => state(b, d)), ["booked", "booked", "free"]);
});

test("kembali tepat tengah malam tidak memakai hari itu", () => {
  const b = board([rent({ end_time: "00:00" })]);
  assert.equal(state(b, 11), "free");
});

test("booking tanpa plat atau plat tak dikenal tetap terlihat", () => {
  const b = board([rent({ plate_number: "", booking_status: "Pending" }), rent({ booking_id: "B", plate_number: "D1532UBP" })]);
  assert.equal(b.unassigned.length, 2);
});

test("mobil yang sudah dikembalikan hari ini kembali siap", () => {
  const b = board([rent({ booking_status: "Completed", returned_at: "2026-12-10 09:00:00" })], "2026-12-10 10:00");
  assert.equal(b.today.free.length, 2);
  assert.equal(state(b, 10), "done");
});

test("mobil perawatan atau nonaktif tidak dihitung siap", () => {
  const b = buildBoard({ vehicles: [{ plate: "Z1", off: true }, { plate: "Z2" }], bookings: [], month: "2026-12", now: "2026-12-10 09:00" });
  assert.deepEqual(b.today.free.map((v) => v.plate), ["Z2"]);
});
