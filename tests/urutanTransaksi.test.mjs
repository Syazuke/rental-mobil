import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sortTransactionsNewestFirst } from "../src/lib/domain/finance.js";

test("transaksi terbaru tampil paling atas dan yang lama di bawah", () => {
  const rows = [
    { id: 1, trx_date: "2027-01-01", description: "lama" },
    { id: 2, trx_date: "2027-01-02", description: "tengah" },
    { id: 4, trx_date: "2027-01-02", description: "tengah terbaru" },
    { id: 3, trx_date: "2027-01-03", description: "terbaru" },
  ];
  const original = rows.map((r) => r.id);

  const sorted = sortTransactionsNewestFirst(rows);

  assert.deepEqual(sorted.map((r) => r.id), [3, 4, 2, 1]);
  assert.deepEqual(rows.map((r) => r.id), original, "daftar asli tidak diubah");
});

test("transaksi aman untuk daftar kosong dan tanggal kosong", () => {
  assert.deepEqual(sortTransactionsNewestFirst([]), []);
  const sorted = sortTransactionsNewestFirst([
    { id: 1, trx_date: "" },
    { id: 2, trx_date: "2027-01-01" },
  ]);
  assert.deepEqual(sorted.map((r) => r.id), [2, 1]);
});

test("Buku Transaksi memakai urutan terbaru di atas", () => {
  const source = readFileSync("src/features/admin/finance/FinanceTab.jsx", "utf8");
  assert.match(source, /sortTransactionsNewestFirst/);
  assert.match(source, /sortTransactionsNewestFirst\(rows\.filter\(\(r\) => r\.trx_date\.startsWith\(month\)\)\)/);
});
