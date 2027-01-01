import { test } from "node:test";
import assert from "node:assert/strict";
const { unitReport, buildUnitWorkbook } = await import("../src/lib/domain/unitReport.js");
const { popularUnits } = await import("../src/lib/domain/grafik.js");

const units = [{ unit_id: "A", unit_name: "Brio", active: 1 }, { unit_id: "B", unit_name: "Avanza", active: 1 }];
const sewa = (id, unit_id, end_date, estimated_price) => ({ booking_id: id, unit_id, customer_name: "Uji", booking_status: "Completed", start_date: "2027-01-01", start_time: "08:00", end_date, end_time: "08:00", estimated_price });
const bookings = [sewa("1", "A", "2027-01-02", 350000), sewa("2", "A", "2027-01-02", 350000), sewa("3", "B", "2027-01-08", 2800000)];
const rows = [{ id: 1, booking_id: "3", category: "DP", amount: 1000000, trx_date: "2027-01-01", method: "Tunai" }];
const data = { units, bookings, rows, first: "2027-01", last: "2027-01", businessName: "Uji" };

test("unit diurutkan menurut lama sewa, bukan jumlah transaksi", () => {
  const { summary, detail } = unitReport(data);
  assert.deepEqual(summary.map((r) => [r.name, r.count, r.hours / 24, r.billed]), [["Avanza", 1, 7, 2800000], ["Brio", 2, 2, 700000]]);
  assert.equal(summary[0].income, 1000000);
  assert.equal(summary[0].due, 1800000);
  assert.equal(detail.length, 3);
  assert.equal(popularUnits({ units, bookings, today: "2027-01-10" })[0].label, "Avanza");
});

test("buku Excel berisi tiga lembar dengan total", () => {
  const wb = buildUnitWorkbook(data);
  assert.deepEqual(wb.SheetNames, ["Per_Unit", "Detail_Sewa", "Transaksi_Unit"]);
  assert.equal(wb.Sheets.Per_Unit.F6.v, 3500000);
});
