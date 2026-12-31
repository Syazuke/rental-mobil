// Menjalankan route API asli dengan database tiruan di memori.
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

test("pengembalian tidak boleh melebihi yang dibayar", async () => {
  setup({ rows: [row(1, "DP", 200000)] });
  assert.equal((await call(finance.POST, owner, trx("Pengembalian DP", 500000))).status, 409);
  assert.equal((await call(finance.POST, owner, trx("Pengembalian DP", 200000))).status, 400);
  assert.equal((await call(finance.POST, owner, { ...trx("Pengembalian DP", 200000), description: "batal" })).status, 200);
});
test("jaminan kembali tidak boleh melebihi jaminan diterima", async () => {
  setup({ rows: [row(1, "Jaminan Diterima", 500000)] });
  assert.equal((await call(finance.POST, admin, trx("Jaminan Dikembalikan", 700000))).status, 409);
  assert.equal((await call(finance.POST, admin, trx("Jaminan Dikembalikan", 500000))).status, 200);
});
test("Admin tidak bisa membatalkan transaksi hari lalu", async () => {
  setup({ rows: [row(1, "Pelunasan", 500000, { created_at: "2026-01-05 09:00:00" })] });
  assert.equal((await call(finance.POST, admin, { cancel_id: 1, reason: "x" })).status, 403);
  assert.equal((await call(finance.POST, owner, { cancel_id: 1, reason: "x" })).status, 200);
});
test("Admin tidak bisa membatalkan transaksi orang lain", async () => {
  setup({ rows: [row(1, "Pelunasan", 500000, { created_by: "owner" })] });
  assert.equal((await call(finance.POST, admin, { cancel_id: 1, reason: "x" })).status, 403);
});
test("Admin masih bisa membatalkan salah ketiknya hari ini", async () => {
  setup({ rows: [row(1, "Pelunasan", 500000)] });
  assert.equal((await call(finance.POST, admin, { cancel_id: 1, reason: "salah ketik" })).status, 200);
});
test("DP yang sudah dikembalikan tidak bisa dibatalkan duluan", async () => {
  setup({ rows: [row(1, "DP", 200000), row(2, "Pengembalian DP", 200000)] });
  assert.equal((await call(finance.POST, owner, { cancel_id: 1, reason: "x" })).status, 409);
});
test("Admin tidak menerima data modal Owner dari API", async () => {
  setup({ rows: [row(1, "Saldo Awal", 9000000), row(2, "Ambil Owner", 100000), row(3, "DP", 1000)] });
  globalThis.user = admin;
  assert.deepEqual((await finance.GET()).body.rows.map((r) => r.category), ["DP"]);
});
test("Admin tidak bisa membatalkan sewa yang sedang jalan (menghapus tagihan)", async () => {
  setup({ booking: { picked_up_at: "2027-03-01 08:00:00" } });
  assert.equal((await call(status.PATCH, admin, { status: "Cancelled", reason: "x" })).status, 403);
});
test("Admin tidak bisa menutup sewa yang belum dimulai", async () => {
  setup();
  assert.equal((await call(status.PATCH, admin, { status: "Completed" })).status, 403);
});
test("perpendek lalu kembalikan jadwal tidak menagih dua kali", async () => {
  const s = setup();
  assert.equal((await call(detail.PATCH, admin, sewa({ end_date: "2027-03-02" }))).status, 200);
  assert.equal((await call(detail.PATCH, admin, sewa())).status, 200);
  assert.equal(s.b.estimated_price, 900000);
});
test("perpanjang 1 hari tetap menambah 1 hari", async () => {
  const s = setup();
  await call(detail.PATCH, admin, sewa({ end_date: "2027-03-05" }));
  assert.equal(s.b.estimated_price, 1200000);
  assert.equal(s.b.duration, 4);
});
test("sopir bentrok ditolak", async () => {
  setup({ driverBusy: true });
  assert.equal((await call(detail.PATCH, admin, sewa({ driver_name: "Asep" }))).status, 409);
});

const perJam = { duration_unit: "hour", duration_value: 5, duration: 1, start_date: "2027-03-01", end_date: "2027-03-01", start_time: "08:00", end_time: "13:00", unit_price_snapshot: 50000, estimated_price: 250000, rental_fee: 250000 };
const sampai = (end_time) => sewa({ end_date: "2027-03-01", end_time });

test("perpanjangan sewa per jam ditagih per jam", async () => {
  const s = setup({ booking: perJam });
  assert.equal((await call(detail.PATCH, admin, sampai("16:00"))).status, 200);
  assert.equal(s.b.estimated_price, 400000);
  assert.equal(s.b.rental_fee, 400000);
  assert.equal(s.b.duration_value, 8);
});
test("sewa per jam dipendekkan lalu diperpanjang tidak menagih dua kali", async () => {
  const s = setup({ booking: perJam });
  await call(detail.PATCH, admin, sampai("10:00"));
  await call(detail.PATCH, admin, sampai("13:00"));
  assert.equal(s.b.estimated_price, 250000);
  assert.equal(s.b.duration_value, 5);
});
test("harga yang belum ditentukan tidak diisi dengan biaya perpanjangan saja", async () => {
  const s = setup({ booking: { ...perJam, estimated_price: 0 } });
  await call(detail.PATCH, admin, sampai("16:00"));
  assert.equal(s.b.estimated_price, 0);
});

test("perpanjangan sewa bulanan ditagih per paket dan tanggal tidak penuh ditolak", async () => {
  const bulanan = { duration_unit: "month", duration_value: 1, duration: 28, start_date: "2027-01-31", end_date: "2027-02-28", estimated_price: 3000000, rental_fee: 3000000, unit_price_snapshot: 3000000 };
  const s = setup({ booking: bulanan });
  assert.equal((await call(detail.PATCH, admin, sewa({ end_date: "2027-03-28" }))).status, 400);
  assert.equal((await call(detail.PATCH, admin, sewa({ end_date: "2027-03-31" }))).status, 200);
  assert.equal(s.b.estimated_price, 6000000);
  assert.equal(s.b.duration_value, 2);
  assert.equal(s.b.duration, 59);
});

test("konfirmasi ditolak bila sopir booking sudah bertugas", async () => {
  setup({ booking: { booking_status: "Pending", driver_name: "Asep" }, driverBusy: true });
  assert.equal((await call(status.PATCH, admin, { status: "Confirmed" })).status, 409);
});
test("harga sewa di luar batas ditolak", async () => {
  setup();
  assert.equal((await call(detail.PATCH, owner, sewa({ estimated_price: 5000000000 }))).status, 400);
});
