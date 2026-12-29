import test from "node:test";
import assert from "node:assert/strict";
import { EXPENSES, OWNER_CATEGORIES, summarize } from "../src/lib/domain/finance.js";
import { buildJournal, buildStatements } from "../src/lib/domain/akuntansi.js";

test("setiap kategori beban masuk laba rugi, jurnal, dan rekap", () => {
  const rows = EXPENSES.filter((c) => c !== "Sewa unit rekanan").map((category, i) => ({ id: i + 1, category, amount: 1000, method: "Tunai", trx_date: "2026-12-29", booking_id: null }));
  const total = rows.length * 1000;
  assert.equal(buildStatements(buildJournal({ rows }), "2026-12").expense, total);
  assert.equal(summarize(rows, "2026-12").expense, total);
});

test("bunga angsuran hanya untuk owner", () => {
  assert.ok(OWNER_CATEGORIES.includes("Bunga Angsuran"));
});
