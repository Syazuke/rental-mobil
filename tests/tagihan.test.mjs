import test from "node:test";
import assert from "node:assert/strict";
import { billUrgency } from "../src/lib/domain/finance.js";
import { buildFinanceWorkbook } from "../src/lib/domain/financeExport.js";

const today = "2026-12-30";
const booking = { booking_id: "BK-1", booking_status: "Confirmed", start_date: "2027-01-05", end_date: "2027-01-06", estimated_price: 500000, customer_name: "A", unit_id: "U1" };

test("urutan tagihan mengikuti tingkat mendesak", () => {
  const ranks = [
    billUrgency(booking, true, today),
    billUrgency({ ...booking, booking_status: "Completed" }, false, today),
    billUrgency({ ...booking, picked_up_at: "2026-12-29 08:00:00" }, false, today),
    billUrgency({ ...booking, start_date: today }, false, today),
    billUrgency(booking, false, today),
  ].map((u) => u.rank);
  assert.deepEqual(ranks, [0, 1, 2, 3, 4]);
});

test("ekspor mencantumkan penginput dan pembatal", () => {
  const rows = [{ id: 1, trx_date: "2026-12-01", category: "DP", booking_id: "BK-1", description: "", method: "Tunai", amount: 100000, created_by: "admin1", created_at: "2026-12-01 09:00:00", cancel_reason: "salah", cancelled_by: "owner1" }, { id: 2, trx_date: "2026-12-02", category: "DP", booking_id: "BK-1", description: "", method: "Tunai", amount: 100000, created_by: "admin2" }];
  const wb = buildFinanceWorkbook({ role: "owner", rows, bookings: [booking], month: "2026-12", businessName: "X" });
  const values = (name) => Object.values(wb.Sheets[name]).map((c) => c?.v);
  for (const v of ["admin1", "owner1", "2026-12-01 09:00:00"]) assert.ok(values("Transaksi").includes(v));
  assert.ok(values("Pesanan").includes("admin2"));
  assert.ok(values("Buku_Besar").includes("admin2"));
});

test("Excel owner memuat data penyewa, Excel admin tidak", () => {
  const renters = [{ booking_id: "BK-1", nik: "3278000000000001", address: "Jl. Tinggal", address_ktp: "Jl. KTP", damage_note: "Rusak: Bodi.", damage_count: 2 }];
  const data = { rows: [], bookings: [booking], month: "2026-12", businessName: "X", renters };
  const sheet = buildFinanceWorkbook({ ...data, role: "owner" }).Sheets.Pesanan;
  const values = Object.values(sheet).map((c) => c?.v);
  for (const v of ["3278000000000001", "Jl. Tinggal", "Jl. KTP", "Pernah, 2 kali"]) assert.ok(values.includes(v), v);
  assert.equal(Object.values(buildFinanceWorkbook({ ...data, role: "admin" }).Sheets.Pesanan).some((c) => c?.v === "3278000000000001"), false);
});
