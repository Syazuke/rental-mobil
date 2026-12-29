import test from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

const hook = `export async function resolve(s, c, next) {
  if (s.startsWith("@/")) return next(new URL(s.slice(2) + ".js", ${JSON.stringify(new URL("../src/", import.meta.url).href)}).href, c);
  return next(s, c);
}`;
register("data:text/javascript," + encodeURIComponent(hook));

const { billedDays, formatLate, getOverdueDays } = await import("../src/lib/utils/format.js");
const { billing, summarize } = await import("../src/lib/domain/finance.js");

const mulai = ["2026-12-29", "08:00"];
for (const [tanggal, jam, hari] of [
  ["2026-12-29", "10:00", 1],
  ["2026-12-30", "08:00", 1],
  ["2026-12-30", "09:00", 1],
  ["2026-12-30", "13:59", 1],
  ["2026-12-30", "14:00", 2],
  ["2026-12-31", "08:00", 2],
  ["2027-01-01", "08:00", 3],
]) {
  test(`sewa sampai ${tanggal} ${jam} dihitung ${hari} hari`, () => assert.equal(billedDays(...mulai, tanggal, jam), hari));
}

const sewa = { booking_id: "A", booking_status: "Confirmed", estimated_price: 700000, end_date: "2026-12-29", end_time: "08:00" };
const bayar = (category, amount, extra = {}) => ({ booking_id: "A", trx_date: "2026-12-29", method: "Tunai", category, amount, ...extra });

test("keterlambatan muncul tepat pada jam kembali", () => {
  assert.equal(getOverdueDays(sewa, new Date("2026-12-29T07:59:00+07:00")), 0);
  assert.equal(getOverdueDays(sewa, new Date("2026-12-29T08:00:00+07:00")), 1);
  assert.equal(formatLate(sewa, new Date("2026-12-29T09:00:00+07:00")), "1 jam 0 menit");
});

test("DP, denda, pengembalian, dan transaksi batal", () => {
  const rows = [bayar("DP", 300000), bayar("Pelunasan", 500000), bayar("Pengembalian Lebih Bayar", 100000), bayar("DP", 999, { cancel_reason: "salah" })];
  const tagihan = billing(sewa, rows, [{ booking_id: "A", extra: 100000, partner_cost: 0 }]);
  assert.equal(tagihan.total, 800000);
  assert.equal(tagihan.paid, 700000);
  assert.equal(tagihan.due, 100000);
});

test("DP hangus tetap tercatat saat batal", () => {
  const tagihan = billing({ ...sewa, booking_status: "Cancelled" }, [bayar("DP", 200000)]);
  assert.equal(tagihan.total, 200000);
  assert.equal(tagihan.due, 0);
});

test("modal dan jaminan tidak dihitung pendapatan", () => {
  const hasil = summarize([bayar("Saldo Awal", 1000000), bayar("Setoran Owner", 500000), bayar("Jaminan Diterima", 500000), bayar("Pelunasan", 700000), bayar("BBM", 150000)], "2026-12");
  assert.equal(hasil.income, 700000);
  assert.equal(hasil.expense, 150000);
  assert.equal(hasil.profit, 550000);
  assert.equal(hasil.closing, 2550000);
});
