import test from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

const root = new URL("../src/", import.meta.url).href;
const data = (c) => "data:text/javascript," + encodeURIComponent(c);
const mocks = {
  "next/server": data("export const NextResponse = { json: (body, o = {}) => ({ body, status: o.status || 200 }) };"),
  "@/lib/server/db": data("export const query = async (s, p) => (await globalThis.db.execute(s, p))[0]; export const transaction = (w) => w(globalThis.db);"),
  "@/lib/server/auth": data("export const getAdmin = async () => globalThis.user;"),
};
register(data(`const m = ${JSON.stringify(mocks)};
export async function resolve(s, c, next) {
  if (m[s]) return { url: m[s], shortCircuit: true };
  if (s.startsWith("@/")) return next(new URL(s.slice(2) + ".js", ${JSON.stringify(root)}).href, c);
  return next(s, c);
}`));
const finance = await import("../src/app/api/admin/finance/route.js");
const closing = await import("../src/app/api/admin/closing/route.js");

const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const admin = { username: "admin", role: "admin" };
const owner = { username: "owner", role: "owner" };
const rows = [
  { id: 1, trx_date: "2026-01-05", category: "Saldo Awal", method: "Tunai", amount: 1000000, created_by: "owner" },
  { id: 2, trx_date: "2026-01-06", category: "BBM", method: "Tunai", amount: 100000, created_by: "admin" },
  { id: 3, trx_date: "2026-01-06", category: "Pelunasan", method: "Transfer", amount: 500000, created_by: "admin" },
];
function setup({ closed = null, counted = [] } = {}) {
  const saved = [];
  globalThis.db = { execute: async (sql, p = []) => {
    if (sql.includes("MAX(period)")) return [[{ p: closed }]];
    if (sql.startsWith("SELECT * FROM finance_cash_counts")) return [counted];
    if (sql.startsWith("INSERT INTO finance_cash_counts")) saved.push(p);
    if (sql.includes("FROM finance_transactions WHERE id = ?")) return [rows.filter((r) => r.id === p[0])];
    if (sql.startsWith("SELECT trx_date")) return [rows];
    if (sql.includes("FROM finance_periods")) return [[]];
    return [sql.startsWith("SELECT") ? [] : { insertId: 1 }];
  } };
  return saved;
}
const call = (fn, user, body) => { globalThis.user = user; return fn({ json: async () => body, headers: { get: () => "application/json" } }); };

test("bulan yang ditutup tidak bisa ditambah atau dibatalkan, termasuk oleh Owner", async () => {
  setup({ closed: "2026-01" });
  assert.equal((await call(finance.POST, owner, { trx_date: "2026-01-20", category: "BBM", method: "Tunai", amount: 1000 })).status, 409);
  assert.equal((await call(finance.POST, owner, { cancel_id: 2, reason: "x" })).status, 409);
  assert.equal((await call(finance.POST, owner, { trx_date: today, category: "BBM", method: "Tunai", amount: 1000 })).status, 200);
});
test("tutup kas menyimpan saldo tunai menurut sistem", async () => {
  const saved = setup();
  assert.equal((await call(closing.POST, admin, { action: "count", date: today, counted: 850000 })).status, 200);
  assert.deepEqual(saved[0].slice(1, 3), [850000, 900000]);
});
test("Admin tidak bisa menghitung ulang, menutup buku, atau mundur jauh", async () => {
  setup({ counted: [{ count_date: today }] });
  assert.equal((await call(closing.POST, admin, { action: "count", date: today, counted: 900000 })).status, 403);
  assert.equal((await call(closing.POST, admin, { action: "close", period: "2026-01" })).status, 403);
  assert.equal((await call(closing.POST, admin, { action: "count", date: "2026-01-06", counted: 1 })).status, 403);
});
test("bulan berjalan tidak bisa ditutup", async () => {
  setup();
  assert.equal((await call(closing.POST, owner, { action: "close", period: today.slice(0, 7) })).status, 400);
});
test("Admin tidak menerima saldo menurut sistem", async () => {
  setup({ counted: [{ count_date: today, counted: 1, expected: 900000, note: "", counted_by: "admin" }] });
  globalThis.user = admin;
  assert.equal((await closing.GET()).body.counts[0].expected, undefined);
});
