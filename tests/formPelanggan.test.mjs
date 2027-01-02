// Pesanan di tempat (route asli, database tiruan), isi otomatis NIK, dan pencarian unit.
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

const bookings = await import("../src/app/api/bookings/route.js");
const { autofill } = await import("../src/lib/domain/autofill.js");
const { filterUnits } = await import("../src/lib/domain/unitSearch.js");
const { repeatFields } = await import("../src/features/admin/bookings/pesanLagi.js");

function database({ blacklist = [] } = {}) {
  const calls = [];
  globalThis.db = { execute: async (sql, params = []) => {
    calls.push({ sql, params });
    if (sql.includes("FROM customer_flags")) return [blacklist];
    if (sql.startsWith("SELECT COUNT(*) AS total")) return [[{ total: 0, mine: 0 }]];
    if (sql.includes("FROM units WHERE unit_id = ? AND active")) return [[{ unit_id: "U", unit_name: "Avanza", price: 350000 }]];
    if (sql.includes("FROM vehicles")) return [[{ plate: "Z1" }]];
    if (sql.startsWith("INSERT INTO bookings")) return [{ insertId: 7 }];
    if (sql.startsWith("INSERT INTO finance_transactions")) return [{ insertId: 9 }];
    return [[]];
  } };
  return calls;
}

const order = { customer_name: "Uji", phone_number: "081234567890", nik: "3278000000000001", unit_id: "U", start_date: "2027-03-01", end_date: "2027-03-04", start_time: "08:00", end_time: "08:00", source: "Datang langsung", source_detail: "teman", confirm: { unit_source: "own", paid: 500000, method: "Tunai" } };
const post = (body) => bookings.POST({ json: async () => body, headers: { get: () => "application/json" } });
const inserted = (calls, table) => calls.find((c) => c.sql.startsWith(`INSERT INTO ${table}`));

test("pesanan di tempat: NIK wajib dan blacklist ditolak sebelum ada yang tersimpan", async () => {
  globalThis.user = { username: "admin", role: "admin" };
  let calls = database();
  assert.equal((await post({ ...order, nik: "123" })).status, 400);
  assert.equal(inserted(calls, "bookings"), undefined);

  calls = database({ blacklist: [{ reason: "merusak mobil" }] });
  assert.equal((await post(order)).status, 409);
  assert.equal(inserted(calls, "bookings"), undefined);
  assert.equal(inserted(calls, "finance_transactions"), undefined);
});

test("pesanan di tempat: tersimpan, terkonfirmasi, dan DP tercatat sekaligus", async () => {
  globalThis.user = { username: "admin", role: "admin" };
  const calls = database();
  assert.equal((await post(order)).status, 200);
  assert.ok(inserted(calls, "bookings").params.includes(order.nik));
  assert.ok(calls.some((c) => c.sql.startsWith("UPDATE bookings SET booking_status = 'Confirmed'")));
  assert.deepEqual(inserted(calls, "finance_transactions").params.slice(1, 3), ["DP", "BK-2027-007"]);
});

test("pesanan di tempat: bayar melebihi total ditolak", async () => {
  globalThis.user = { username: "admin", role: "admin" };
  const calls = database();
  assert.equal((await post({ ...order, confirm: { ...order.confirm, paid: 99000000 } })).status, 409);
  assert.equal(inserted(calls, "finance_transactions"), undefined);
});

test("pengunjung website tidak bisa mengonfirmasi atau mengisi NIK", async () => {
  globalThis.user = undefined;
  const calls = database();
  assert.equal((await post({ ...order, address: "Tasik" })).status, 200);
  assert.equal(inserted(calls, "bookings").params.includes(order.nik), false);
  assert.equal(calls.some((c) => c.sql.includes("'Confirmed', history")), false);
  assert.equal(inserted(calls, "finance_transactions"), undefined);
});

test("isi otomatis tidak menimpa ketikan admin dan ikut berganti bila NIK berganti", () => {
  const a = autofill({ customer_name: "Ketikan", phone_number: "" }, { customer_name: "Lama", phone_number: "081", address: "Jl. A" });
  assert.deepEqual(a.changes, { phone_number: "081", address: "Jl. A" });
  const b = autofill({ customer_name: "Ketikan", phone_number: "081", address: "Jl. A" }, null, a.filled);
  assert.deepEqual(b.changes, { phone_number: "", address: "" });
});

test("pilih unit mengerucut sesuai ketikan; pesan lagi tidak menyalin tanggal", () => {
  const units = [{ unit_name: "Toyota Innova Reborn" }, { unit_name: "Toyota Avanza" }];
  assert.equal(filterUnits(units, "").length, 2);
  assert.deepEqual(filterUnits(units, "inn toy"), [units[0]]);
  assert.deepEqual(repeatFields({ unit_id: "U", service_package: "sopir", service_addon: "driver", start_date: "2026-01-01" }), { unit_id: "U", service: "Dengan Sopir", driver: true });
});
