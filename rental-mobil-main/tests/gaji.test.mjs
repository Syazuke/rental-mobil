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
const { driverHonor, driverRecap, paidTripIds } = await import("../src/lib/domain/payroll.js");
const { POST } = await import("../src/app/api/admin/finance/route.js");

const trip = (booking_id, duration, extra = {}) => ({ booking_id, duration, driver_name: "Asep", booking_status: "Completed", picked_up_at: "x", end_date: "2027-01-10", ...extra });
const trips = [trip("A", 1), trip("B", 3, { driver_name: " asep " }), trip("C", 2, { booking_status: "Confirmed" }), trip("D", 2, { booking_status: "Cancelled" }), trip("E", 1, { end_date: "2027-02-02" })];

test("honor 300.000 per hari, hanya perjalanan selesai", () => {
  const h = driverHonor(trips, new Set(), "Asep", "2027-01");
  assert.deepEqual([h.trips, h.days, h.pay], [2, 4, 1200000]);
  assert.deepEqual(driverRecap(trips, "2027-01")[0].running, 1);
});
test("perjalanan yang sudah dibayar tidak dibayar lagi, yang tertinggal terbawa", () => {
  const paid = paidTripIds([{ trip_ids: "A" }], () => true);
  assert.deepEqual(driverHonor(trips, paid, "Asep", "2027-02").ids, ["B", "E"]);
});

function setup() {
  const inserted = [];
  globalThis.db = { execute: async (sql, p = []) => {
    if (sql.startsWith("SELECT * FROM finance_payroll WHERE id")) return [[{ id: 1, name: "Asep", period: "2027-01", salary: 1500000, allowance: 200000, bonus: 100000, deduction: 50000 }]];
    if (sql.startsWith("SELECT booking_id, booking_status")) return [trips.filter((t) => t.booking_status === "Completed")];
    if (sql.startsWith("INSERT INTO finance_transactions")) inserted.push(p);
    return [sql.startsWith("SELECT") ? [] : { insertId: 7 }];
  } };
  return inserted;
}
const call = (user, body) => { globalThis.user = user; return POST({ json: async () => body, headers: { get: () => "application/json" } }); };

test("Admin tidak boleh mengelola atau membayar gaji", async () => {
  setup();
  const admin = { username: "admin", role: "admin" };
  assert.equal((await call(admin, { action: "payroll", name: "Asep", period: "2027-01", salary: 0 })).status, 403);
  assert.equal((await call(admin, { action: "payroll_delete", id: 1 })).status, 403);
  assert.equal((await call(admin, { action: "pay", id: 1, method: "Tunai" })).status, 403);
});
test("Owner membayar: gaji pokok + tunjangan + bonus - potongan + honor", async () => {
  const inserted = setup();
  assert.equal((await call({ username: "owner", role: "owner" }, { action: "pay", id: 1, method: "Tunai" })).status, 200);
  assert.equal(inserted[0][3], 1500000 + 200000 + 100000 - 50000 + 1200000);
});
