// Verifikasi penyewa saat Mulai Sewa, dijalankan pada route asli dengan database tiruan.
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

const detail = await import("../src/app/api/bookings/[id]/detail/route.js");
const bookings = await import("../src/app/api/bookings/route.js");

const renter = { nik: "3278000000000001", address: "Jl. Tinggal 1", address_ktp: "Jl. KTP 2" };
const request = (body) => ({ json: async () => body, headers: { get: () => "application/json" } });

function setup({ booking = {}, paid = 0 } = {}) {
  globalThis.user = { username: "admin", role: "admin" };
  const b = { booking_id: "A", unit_id: "U", booking_status: "Confirmed", start_date: "2026-01-01", start_time: "08:00", end_date: "2026-01-04", end_time: "08:00", duration: 3, estimated_price: 900000, service_addon: "none", history: "[]", picked_up_at: null, invoice_rev: 0, source: "Website", ...booking };
  const calls = [];
  globalThis.db = { execute: async (sql, params = []) => {
    calls.push({ sql, params });
    if (sql.includes("FROM bookings WHERE booking_id = ?")) return [[b]];
    if (sql.includes("COALESCE(SUM(IF(category")) return [[{ n: paid }]];
    if (sql.includes("FROM vehicles")) return [[{ plate: "Z1", unit_id: "U", ownership: "Milik" }]];
    return [[]];
  } };
  return calls;
}

const patch = (extra) => detail.PATCH(request({ start_time: "08:00", end_time: "08:00", end_date: "2026-01-04", plate_number: "Z1", source: "Website", ...renter, ...extra }), { params: { id: "A" } });
const all = { nik_ktp: true, alamat: true, kk: true, sim: true };
const updated = (calls) => calls.find((c) => c.sql.startsWith("UPDATE bookings"));

test("Mulai Sewa tanpa centang ditolak", async () => {
  for (const checks of [undefined, {}, { ...all, sim: false }, { ...all, nik_ktp: "ya" }]) {
    const calls = setup({ paid: 1000 });
    assert.equal((await patch({ start: true, checks })).status, 400);
    assert.equal(updated(calls), undefined);
  }
});

test("Mulai Sewa tanpa alamat KTP ditolak", async () => {
  setup({ paid: 1000 });
  assert.equal((await patch({ start: true, checks: all, address_ktp: "" })).status, 400);
});

test("Mulai Sewa lengkap tercatat di riwayat dan audit", async () => {
  const calls = setup({ paid: 1000 });
  assert.equal((await patch({ start: true, checks: all })).status, 200);
  assert.ok(calls.some((c) => c.params[1] === "serah_terima" && c.params[0] === "admin"));
  assert.ok(updated(calls).params.some((p) => String(p).includes("Diverifikasi admin")));
});

test("pakai sopir tidak perlu centang KK dan SIM", async () => {
  setup({ paid: 1000, booking: { service_addon: "driver" } });
  assert.equal((await patch({ start: true, driver_name: "Asep", checks: { nik_ktp: true, alamat: true } })).status, 200);
});

test("tanpa pembayaran harus konfirmasi bayar di akhir", async () => {
  setup();
  assert.equal((await patch({ start: true, checks: all })).status, 409);
  setup();
  assert.equal((await patch({ start: true, checks: all, pay_later: true })).status, 200);
});

test("Admin tidak bisa mengosongkan NIK atau alamat setelah sewa mulai", async () => {
  for (const key of ["nik", "address", "address_ktp"]) {
    const calls = setup({ booking: { picked_up_at: "2026-01-01 08:00:00", ...renter } });
    assert.equal((await patch({ [key]: "" })).status, 400, key);
    assert.equal(updated(calls), undefined);
  }
});

test("booking lama tanpa alamat KTP tetap bisa disimpan", async () => {
  setup({ booking: { picked_up_at: "2026-01-01 08:00:00", ...renter, address_ktp: "" } });
  assert.equal((await patch({ address_ktp: "" })).status, 200);
});

test("booking website tanpa alamat tinggal ditolak server", async () => {
  setup();
  globalThis.user = null;
  const res = await bookings.POST(request({ customer_name: "Uji", phone_number: "081234567890", unit_id: "U", start_date: "2099-01-01", end_date: "2099-01-02", address: "   " }));
  assert.equal(res.status, 400);
  assert.match(res.body.error, /Alamat tinggal/);
});

test("riwayat penyewa menampilkan kerusakan, keterlambatan, dan sisa tagihan", async () => {
  globalThis.user = { username: "admin", role: "admin" };
  const old = { booking_id: "LAMA", booking_status: "Completed", nik: renter.nik, estimated_price: 500000, end_date: "2025-05-02", end_time: "08:00", returned_at: "2025-05-02 15:00:00", damage_note: "Rusak: Bodi. Penyok" };
  globalThis.db = { execute: async (sql) => {
    if (sql.startsWith("SELECT booking_id, phone_number")) return [[{ booking_id: "A", phone_number: "081234567890", ...renter }]];
    if (sql.includes("FROM bookings b LEFT JOIN units")) return [[old]];
    return [[]];
  } };
  const [item] = (await detail.GET(request(), { params: { id: "A" } })).body.renter_history;
  assert.deepEqual([item.matched, item.check, item.late, item.due], ["NIK", "rusak", true, 500000]);
});

test("NIK sewa yang sudah selesai tidak bisa dikosongkan", async () => {
  setup({ booking: { booking_status: "Completed", ...renter } });
  assert.equal((await patch({ nik: "" })).status, 400);
});
