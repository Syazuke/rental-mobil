import test from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

const root = new URL("../src/", import.meta.url).href;
const data = (code) => "data:text/javascript," + encodeURIComponent(code);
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

const load = (p) => import(new URL(p, root).href);
const finance = await load("app/api/admin/finance/route.js");
const status = await load("app/api/bookings/[id]/route.js");
const detail = await load("app/api/bookings/[id]/detail/route.js");

const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const admin = { username: "admin", role: "admin" };
const owner = { username: "owner", role: "owner" };

function setup({ booking = {}, rows = [], driverBusy = false } = {}) {
  const b = { booking_id: "A", unit_id: "U", booking_status: "Confirmed", start_date: "2027-03-01", start_time: "08:00", end_date: "2027-03-04", end_time: "08:00", duration: 3, unit_price_snapshot: 300000, estimated_price: 900000, addon_fee: 0, service_addon: "none", history: "[]", picked_up_at: null, invoice_rev: 0, ...booking };
  const state = { b, sql: [] };
  globalThis.db = { execute: async (sql, p = []) => {
    state.sql.push(sql);
    if (sql.startsWith("UPDATE bookings SET start_time")) {
      const cols = [...sql.matchAll(/(\w+) = \?/g)].map((m) => m[1]).slice(0, -1);
      cols.forEach((c, i) => { b[c] = p[i]; });
      return [{}];
    }
    if (sql.includes("driver_name = ?") && sql.startsWith("SELECT booking_id")) return [driverBusy ? [{ booking_id: "B" }] : []];
    if (sql.includes("MAX(period)")) return [[{ p: globalThis.closed || null }]];
    if (sql.includes("FROM finance_transactions WHERE id = ?")) return [rows.filter((r) => r.id === p[0])];
    if (sql.includes("FROM finance_transactions WHERE category = ?")) return [[]];
    if (sql.includes("FROM finance_transactions WHERE booking_id = ?")) return [rows];
    if (sql.includes("FROM finance_transactions")) return [sql.includes("NOT IN") ? rows.filter((r) => !["Gaji", "Saldo Awal", "Setoran Owner", "Ambil Owner", "Angsuran Kendaraan"].includes(r.category)) : rows.filter((r) => r.category !== "Gaji" || !sql.includes("<> 'Gaji'"))];
    if (sql.includes("FROM bookings WHERE booking_id = ?")) return [[b]];
    if (sql.includes("FROM finance_")) return [[]];
    if (sql.includes("FROM vehicles")) return [[{ n: 1 }]];
    return [sql.startsWith("SELECT") ? [] : { insertId: 9 }];
  } };
  return state;
}
const row = (id, category, amount, extra = {}) => ({ id, category, amount, booking_id: "A", trx_date: today, method: "Tunai", created_by: "admin", created_at: `${today} 09:00:00`, cancel_reason: null, ...extra });
const request = (body) => ({ json: async () => body, headers: { get: () => "application/json" } });
const call = async (fn, user, body) => { globalThis.user = user; return fn(request(body), { params: Promise.resolve({ id: "A" }) }); };
const trx = (category, amount) => ({ trx_date: today, category, amount, booking_id: "A", method: "Tunai" });
const sewa = (extra = {}) => ({ start_time: "08:00", end_time: "08:00", end_date: "2027-03-04", ...extra });

test("Pelunasan yang kurang dari sisa ditolak", async () => {
  setup();
  assert.equal((await call(finance.POST, admin, trx("Pelunasan", 1000))).status, 409);
  assert.equal((await call(finance.POST, admin, trx("DP", 1000))).status, 200);
});
test("perpanjangan tanpa plat tidak boleh menabrak booking lain", async () => {
  setup();
  const execute = globalThis.db.execute;
  globalThis.db.execute = async (sql, p) => (sql.startsWith("SELECT booking_id, history") && sql.includes("unit_id = ?") ? [[{ booking_id: "B", history: "[]", start_date: "2027-03-05", start_time: "08:00", end_date: "2027-03-07", end_time: "08:00" }]] : execute(sql, p));
  assert.equal((await call(detail.PATCH, admin, sewa({ end_date: "2027-03-06" }))).status, 409);
});
test("denda pada booking batal ditolak", async () => {
  setup({ booking: { booking_status: "Cancelled" } });
  assert.equal((await call(finance.POST, owner, { action: "extra", booking_id: "A", extra: 1000 })).status, 409);
});
test("denda dan harga di bulan yang sudah ditutup terkunci", async () => {
  setup({ booking: { booking_status: "Completed", returned_at: "2027-03-04 08:00:00" } });
  globalThis.closed = "2027-03";
  assert.equal((await call(finance.POST, owner, { action: "extra", booking_id: "A", extra: 1000 })).status, 409);
  assert.equal((await call(detail.PATCH, owner, sewa({ estimated_price: 1 }))).status, 409);
  assert.equal((await call(status.PATCH, owner, { correction: "reopen", reason: "x" })).status, 409);
  globalThis.closed = null;
});
test("hanya owner yang bisa mengoreksi status", async () => {
  setup({ booking: { booking_status: "Completed" } });
  assert.equal((await call(status.PATCH, admin, { correction: "reopen", reason: "x" })).status, 403);
  assert.equal((await call(status.PATCH, owner, { correction: "reopen", reason: "x" })).status, 200);
});
