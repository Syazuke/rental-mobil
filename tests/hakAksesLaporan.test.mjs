import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const root = new URL("../src/", import.meta.url).href;
registerHooks({ resolve: (s, c, next) => next(s.startsWith("@/") ? new URL(`${s.slice(2)}.js`, root).href : s, c) });
const { buildLedger, reportText } = await import("../src/lib/domain/ledger.js");

const row = (id, trx_date, category, amount) => ({ id, trx_date, category, amount, method: "Tunai", description: "uji", created_by: "admin" });
const rows = [row(1, "2027-01-01", "DP", 100000), row(2, "2027-01-02", "DP", 200000)];

test("teks admin tidak memuat jumlah, teks owner memuat", () => {
  const l = buildLedger({ rows, from: "2027-01-01", to: "2027-01-07" });
  const admin = reportText(l, false);
  assert.doesNotMatch(admin, /Jumlah|Pemasukan|Saldo|300\.000|masuk /);
  assert.match(admin, /100\.000/);
  assert.match(reportText(l, true), /Jumlah pemasukan: 300\.000/);
});
