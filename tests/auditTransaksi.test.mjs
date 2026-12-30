import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

const root = new URL("../src/", import.meta.url).href;
const data = (c) => "data:text/javascript," + encodeURIComponent(c);
const mocks = {
  "next/server": data("export const NextResponse = { json: (body, o = {}) => ({ body, status: o.status || 200 }) };"),
  "@/lib/server/db": data("export const query = async () => []; export const transaction = (w) => w(globalThis.db);"),
  "@/lib/server/auth": data("export const getAdmin = async () => ({ username: 'admin', role: 'admin' });"),
};
register(data(`const m = ${JSON.stringify(mocks)};
export async function resolve(s, c, next) {
  if (m[s]) return { url: m[s], shortCircuit: true };
  if (s.startsWith("@/")) return next(new URL(s.slice(2) + ".js", ${JSON.stringify(root)}).href, c);
  return next(s, c);
}`));

const { POST } = await import("../src/app/api/admin/finance/route.js");

test("transaksi baru tercatat di audit_log", async () => {
  const calls = [];
  globalThis.db = { execute: async (sql, params = []) => {
    calls.push({ sql, params });
    return [sql.startsWith("INSERT INTO finance_transactions") ? { insertId: 7 } : sql.startsWith("SELECT COALESCE") ? [{ n: 0 }] : []];
  } };
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const body = { trx_date: today, category: "Lain-lain", description: "uji", method: "Tunai", amount: 10000 };
  const res = await POST({ json: async () => body, headers: { get: () => "application/json" } });
  assert.equal(res.status, 200);
  const log = calls.find((c) => c.sql.includes("audit_log"));
  assert.ok(log, "tidak ada catatan audit");
  assert.ok(log.params.includes("tambah_transaksi"));
});
