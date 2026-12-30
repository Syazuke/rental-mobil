import test from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("data:text/javascript," + encodeURIComponent(`export async function resolve(s, c, next) {
  if (s.startsWith("@/")) return next(new URL(s.slice(2) + ".js", ${JSON.stringify(new URL("../src/", import.meta.url).href)}).href, c);
  return next(s, c);
}`));
const { buildLedger, periodRange, reportText } = await import("../src/lib/domain/ledger.js");

let id = 0;
const t = (trx_date, category, method, amount, extra = {}) => ({ id: ++id, trx_date, category, method, amount, description: "", ...extra });
// Angka dari buku Laporan Mobil 25 dan 26 Desember 2026.
const rows = [
  t("2026-12-24", "Saldo Awal", "Transfer", 16138752),
  t("2026-12-25", "Pelunasan", "Transfer", 1600000),
  t("2026-12-25", "Pelunasan", "Tunai", 1200000),
  t("2026-12-25", "Angsuran Kendaraan", "Transfer", 4547300),
  t("2026-12-26", "Pelunasan", "Transfer", 250000),
  t("2026-12-26", "Pelunasan", "Tunai", 600000),
  t("2026-12-26", "BBM", "Tunai", 99000, { cancel_reason: "salah" }),
];
const run = (from, to = from) => buildLedger({ rows, from, to });

test("harian cocok dengan buku", () => {
  assert.equal(run("2026-12-25").closing, 14391452);
  const l = run("2026-12-26");
  assert.deepEqual([l.opening, l.in, l.out, l.closing], [14391452, 850000, 0, 15241452]);
  assert.match(reportText(l, true), /Saldo akhir: 15\.241\.452/);
  assert.doesNotMatch(reportText(l, false), /Saldo/);
});
test("bulanan: saldo, buku besar, tunai dan bank konsisten", () => {
  const l = run(...periodRange("Bulanan", "2026-12-26"));
  assert.equal(l.closing, 15241452);
  assert.equal(l.cash + l.bank, l.closing);
  assert.equal(l.accounts.reduce((n, a) => n + a.in - a.out, 0), l.in - l.out);
  assert.equal(l.days.at(-1).balance, l.closing);
  assert.equal(l.cancelled.length, 1);
});
test("batas minggu dan bulan", () => {
  assert.deepEqual(periodRange("Mingguan", "2026-12-26"), ["2026-12-22", "2026-12-28"]);
  assert.deepEqual(periodRange("Mingguan", "2026-12-31"), ["2026-12-29", "2026-12-31"]);
  assert.deepEqual(periodRange("Bulanan", "2027-02-10"), ["2027-02-01", "2027-02-28"]);
});
test("periode tanpa transaksi", () => {
  const l = run("2027-01-05");
  assert.deepEqual([l.in, l.out, l.opening, l.closing], [0, 0, 15241452, 15241452]);
});

test("keterangan sewa per jam memakai jam, bukan hari", () => {
  const l = buildLedger({ rows: [t("2026-12-10", "DP", "Tunai", 1000, { booking_id: "J" })], bookings: [{ booking_id: "J", customer_name: "Ani", duration: 1, duration_unit: "hour", duration_value: 5, estimated_price: 1000, booking_status: "Confirmed" }], from: "2026-12-10", to: "2026-12-10" });
  assert.equal(l.entries[0].label, "Ani, 5 jam");
});
