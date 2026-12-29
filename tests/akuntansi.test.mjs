import test from "node:test";
import assert from "node:assert/strict";
import { buildJournal, buildStatements } from "../src/lib/domain/akuntansi.js";

let id = 0;
const trx = (category, amount, o = {}) => ({ id: ++id, trx_date: "2026-12-25", method: "Tunai", category, amount, booking_id: null, ...o });
const sewa = (o) => ({ booking_id: "A", booking_status: "Completed", end_date: "2027-01-02", estimated_price: 800000, ...o });
const report = (rows, bookings = [], extras = [], month = "2026-12") => buildStatements(buildJournal({ rows, bookings, extras }), month, bookings);

test("DP sebelum sewa selesai adalah uang muka, bukan pendapatan", () => {
  const rows = [trx("DP", 300000, { booking_id: "A" })];
  const des = report(rows, [sewa()]);
  assert.deepEqual([des.revenue, des.liabilities, des.closingCash], [0, 300000, 300000]);
  const jan = report(rows, [sewa()], [], "2027-01");
  assert.deepEqual([jan.revenue, jan.balance[1103], jan.balance[2101]], [800000, 500000, 0]);
});

test("cocok dengan buku manual 25 dan 26 Desember", () => {
  const rows = [
    trx("Saldo Awal", 16138752),
    trx("Pelunasan", 1600000, { method: "Transfer", booking_id: "T" }),
    trx("Pelunasan", 1200000, { booking_id: "C" }),
    trx("Angsuran Kendaraan", 4547300),
  ];
  assert.equal(report(rows).closingCash, 14391452);
  rows.push(trx("Pelunasan", 850000, { trx_date: "2026-12-26", booking_id: "D" }));
  assert.equal(report(rows).closingCash, 15241452);
});

test("jaminan, modal, dan prive tidak masuk laba rugi", () => {
  const s = report([trx("Setoran Owner", 5000000), trx("Jaminan Diterima", 500000), trx("Ambil Owner", 1000000)]);
  assert.deepEqual([s.profit, s.assets, s.liabilities, s.equity], [0, 4500000, 500000, 4000000]);
});

test("transaksi batal diabaikan dan kategori asing ditolak", () => {
  assert.equal(report([trx("BBM", 100000, { cancel_reason: "salah" })]).expense, 0);
  assert.throws(() => report([trx("Lain", 1)]));
});

test("DP booking batal diberi peringatan", () => {
  const s = report([trx("DP", 100000, { booking_id: "A" })], [sewa({ booking_status: "Cancelled" })]);
  assert.equal(s.revenue, 0);
  assert.equal(s.warnings.length, 1);
});

test("1000 skenario acak selalu seimbang", () => {
  const kinds = ["DP", "Pelunasan", "Pengembalian DP", "DP Sebelum Sistem", "BBM", "Cuci", "Servis", "Gaji", "Sewa unit rekanan", "Jaminan Diterima", "Jaminan Dikembalikan", "Setoran Owner", "Saldo Awal", "Ambil Owner", "Angsuran Kendaraan"];
  let seed = 7;
  const pick = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let run = 0; run < 1000; run++) {
    const rows = Array.from({ length: 20 }, () => trx(kinds[pick(kinds.length)], 1 + pick(2000000), { booking_id: "AB"[pick(2)], method: pick(2) ? "Tunai" : "Transfer", trx_date: `2026-12-${10 + pick(20)}` }));
    const bookings = ["A", "B"].map((b) => sewa({ booking_id: b, end_date: `2026-12-${10 + pick(20)}` }));
    const journal = buildJournal({ rows, bookings, extras: [{ booking_id: "A", extra: pick(100000), partner_cost: pick(100000) }] });
    for (const e of journal) assert.equal(e.lines.reduce((n, l) => n + l.debit - l.credit, 0), 0);
    const s = buildStatements(journal, "2026-12", bookings);
    assert.equal(s.assets, s.liabilities + s.equity);
    assert.equal(s.closingCash, (s.balance[1101] || 0) + (s.balance[1102] || 0));
  }
});
