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

const units = await import("../src/app/api/admin/[resource]/route.js");
const bookings = await import("../src/app/api/bookings/route.js");
const detail = await import("../src/app/api/bookings/[id]/detail/route.js");
const { durationLabel } = await import("../src/lib/domain/rental.js");

const request = (body) => ({ json: async () => body, headers: { get: () => "application/json" } });
const owner = { username: "owner", role: "owner" };

function database(answers = {}) {
  const calls = [];
  globalThis.db = { execute: async (sql, params = []) => {
    calls.push({ sql, params });
    const key = Object.keys(answers).find((k) => sql.startsWith(k));
    return [key ? answers[key] : []];
  } };
  return calls;
}

const addUnit = (body) => {
  globalThis.user = owner;
  return units.POST(request({ unit_name: "Unit Uji", category_id: 1, price: 100000, ...body }), { params: { resource: "units" } });
};

test("tambah unit tidak menulis kolom dua kali", async () => {
  for (const body of [{}, { features: ["ABS"], doors: 3, ac: "Tidak" }]) {
    const calls = database({ "SELECT category_id": [{ category_id: 1 }], "SELECT MAX": [{ n: 3 }] });
    assert.equal((await addUnit(body)).status, 200);
    const insert = calls.find((c) => c.sql.startsWith("INSERT INTO units"));
    const columns = insert.sql.match(/\(([^)]*)\)/)[1].split(", ");
    assert.equal(new Set(columns).size, columns.length);
    assert.equal(insert.params.length, columns.length);
    assert.equal(insert.params[columns.indexOf("doors")], body.doors ?? 4);
  }
});

test("kategori yang tidak ada ditolak", async () => {
  database();
  assert.equal((await addUnit({ category_id: 999 })).status, 400);
});

test("harga kesepakatan di luar batas ditolak", async () => {
  globalThis.user = { username: "admin", role: "admin" };
  database();
  const body = { customer_name: "Uji", phone_number: "081234567890", unit_id: "UNT-001", start_date: "2027-01-01", end_date: "2027-01-02" };
  for (const manual_price of [-1, 1.5, 1e20, "abc"]) {
    assert.equal((await bookings.POST(request({ ...body, manual_price }))).status, 400);
  }
});

test("total biaya yang dikosongkan tidak menjadi 0", async () => {
  globalThis.user = owner;
  const calls = database({ "SELECT unit_id FROM bookings": [{ unit_id: "UNT-001" }], "SELECT * FROM bookings": [{ booking_status: "Pending" }] });
  const res = await detail.PATCH(request({ estimated_price: "" }), { params: { id: "BK-1" } });
  assert.equal(res.status, 400);
  assert.equal(calls.some((c) => c.sql.startsWith("UPDATE")), false);
});

test("label durasi mengikuti jenis sewa", () => {
  assert.equal(durationLabel({ duration: 1, duration_unit: "hour", duration_value: 5 }), "5 jam");
  assert.equal(durationLabel({ duration: 1, package_hours: 12 }), "12 jam");
  assert.equal(durationLabel({ duration: 3 }), "3 hari");
});
