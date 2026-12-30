import test from "node:test";
import assert from "node:assert/strict";
import { depreciation, unitProfit } from "../src/lib/domain/asset.js";
import { buildJournal, buildStatements } from "../src/lib/domain/akuntansi.js";

const asset = { plate: "Z 1 A", source: "lama", start_date: "2026-10-05", cost: 100000, residual: 0, months: 3 };
const trx = (id, category, amount, o = {}) => ({ id, category, amount, method: "-", trx_date: "2026-10-10", booking_id: null, ...o });

test("penyusutan habis tepat sesuai nilai", () => {
  const all = ["2026-09", "2026-10", "2026-11", "2026-12", "2027-01"].map((m) => depreciation(asset, m));
  assert.deepEqual(all, [0, 33333, 33333, 33334, 0]);
});

test("aset, utang awal, dan uang muka hangus menjaga neraca seimbang", () => {
  const rows = [
    trx(1, "DP", 5000, { method: "Tunai", booking_id: "A" }),
    trx(2, "Uang Muka Hangus", 5000, { booking_id: "A" }),
    trx(3, "Utang Awal Kendaraan", 40000),
    trx(4, "Beli Kendaraan", 2000, { method: "Tunai" }),
  ];
  const s = buildStatements(buildJournal({ rows, assets: [asset], until: "2026-12" }), "2026-12");
  assert.equal(s.assets, s.liabilities + s.equity);
  assert.equal(s.liabilities, 40000);
  assert.equal(s.balance[1202], -100000);
  assert.equal(s.closingCash, 3000);
});

test("untung per mobil dikurangi biaya dan penyusutan", () => {
  const [u] = unitProfit({ rows: [trx(1, "Servis", 1000, { plate: "Z1A" })], bookings: [{ booking_id: "A", booking_status: "Completed", end_date: "2026-10-09", plate_number: "Z 1 A", estimated_price: 90000 }], assets: [asset], month: "2026-10" });
  assert.equal(u.profit, 55667);
});
