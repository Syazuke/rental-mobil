import test from "node:test";
import assert from "node:assert/strict";
import { monthlyResult, expenseBreakdown, usageAhead, popularUnits } from "../src/lib/domain/grafik.js";

const entry = (date, account, debit, credit) => ({ date, lines: [{ account, debit, credit }] });
const journal = [entry("2026-12-05", 4101, 0, 900), entry("2026-12-06", 5101, 100, 0), entry("2026-12-07", 5103, 300, 0)];

test("enam bulan berurutan melewati pergantian tahun", () => {
  const list = monthlyResult(journal, "2027-01");
  assert.deepEqual([list[0].month, list[5].month], ["2026-08", "2027-01"]);
  assert.deepEqual([list[4].revenue, list[4].expense], [900, 400]);
});

test("pengeluaran diurutkan dari yang terbesar", () => {
  assert.deepEqual(expenseBreakdown(journal, "2026-12").map((i) => i.value), [300, 100]);
});

test("pemakaian mobil menyeberang bulan", () => {
  const bookings = [{ booking_id: "A", booking_status: "Confirmed", plate_number: "Z1", start_date: "2027-01-01", end_date: "2027-01-02", start_time: "08:00", end_time: "08:00" }];
  const list = usageAhead({ vehicles: [{ plate: "Z1" }], bookings, now: "2026-12-31 09:00" });
  assert.deepEqual(list.slice(0, 4).map((d) => d.used), [0, 1, 1, 0]);
});

test("unit terlaris mengabaikan booking batal", () => {
  const row = (booking_status) => ({ booking_status, unit_id: "U", start_date: "2026-12-20" });
  assert.equal(popularUnits({ units: [], bookings: [row("Completed"), row("Cancelled")], today: "2026-12-31" })[0].value, 1);
});

test("booking terkonfirmasi tanpa plat tetap dihitung memakai mobil", async () => {
  const { usageAhead } = await import("../src/lib/domain/grafik.js");
  const vehicles = [{ plate: "Z1", unit_id: "U1" }, { plate: "Z2", unit_id: "U1" }];
  const booking = { booking_id: "B1", unit_id: "U1", booking_status: "Confirmed", plate_number: "", start_date: "2026-12-31", end_date: "2027-01-01" };
  const used = (b) => usageAhead({ vehicles, bookings: [b], now: "2026-12-31 13:00", days: 3 }).map((d) => d.used);
  assert.deepEqual(used(booking), [1, 1, 0]);
  assert.deepEqual(used({ ...booking, history: [{ partner: true }] }), [0, 0, 0]);
  assert.deepEqual(used({ ...booking, booking_status: "Pending" }), [0, 0, 0]);
});
