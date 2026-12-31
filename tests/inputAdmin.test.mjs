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
  assert.equal(durationLabel({ duration: 30, duration_unit: "month", duration_value: 2 }), "2 bulan");
  assert.equal(durationLabel({ duration: 365, duration_unit: "year", duration_value: 1 }), "1 tahun");
});

const bookingBase = {
  customer_name: "Uji Durasi",
  phone_number: "081234567890",
  unit_id: "UNT-001",
  address: "Tasikmalaya",
  service_package: "lepas-kunci",
  service_addon: "none",
};

test("booking per jam kurang dari 12 jam ditolak", async () => {
  globalThis.user = undefined;
  database();
  const shortHour = await bookings.POST(request({
    ...bookingBase,
    duration_unit: "hour",
    start_datetime: "2027-02-01T08:00",
    end_datetime: "2027-02-01T19:00",
  }));
  assert.equal(shortHour.status, 400);
  assert.match(shortHour.body.error, /minimal 12 jam/i);
});

test("booking harian kurang dari 12 jam ditolak", async () => {
  globalThis.user = undefined;
  database();
  const shortDay = await bookings.POST(request({
    ...bookingBase,
    duration_unit: "day",
    start_date: "2027-02-01",
    end_date: "2027-02-01",
    start_time: "08:00",
    end_time: "19:00",
  }));
  assert.equal(shortDay.status, 400);
  assert.match(shortDay.body.error, /minimal 12 jam/i);
});

test("booking bulanan menolak tanggal selesai yang bukan kelipatan bulan penuh", async () => {
  globalThis.user = undefined;
  database();
  const invalidMonth = await bookings.POST(request({
    ...bookingBase,
    duration_unit: "month",
    start_date: "2027-01-15",
    end_date: "2027-02-20",
    start_time: "08:00",
    end_time: "08:00",
  }));
  assert.equal(invalidMonth.status, 400);
  assert.match(invalidMonth.body.error, /kelipatan bulan penuh/i);
});

test("booking bulanan memakai harga bulanan dan menyimpan durasi paket", async () => {
  globalThis.user = undefined;
  const calls = database({
    "SELECT unit_id FROM units": [],
    "SELECT booking_id FROM bookings": [],
    "SELECT COUNT(*)": [{ total: 0, mine: 0 }],
    "SELECT unit_id, unit_name": [{
      unit_id: "UNT-001",
      unit_name: "Honda Brio",
      price: 200000,
      hourly_price: 40000,
      monthly_price: 3000000,
      yearly_price: 30000000,
      service_type: "Lepas Kunci",
    }],
    "SELECT data FROM business_settings": [{ data: JSON.stringify({ delivery_fee: 75000, driver_fee: 150000, deposit_amount: 500000 }) }],
    "INSERT INTO bookings": { insertId: 7 },
    "UPDATE bookings SET booking_id": {},
  });
  const res = await bookings.POST(request({
    ...bookingBase,
    duration_unit: "month",
    start_date: "2027-01-31",
    end_date: "2027-02-28",
    start_time: "08:00",
    end_time: "08:00",
  }));
  assert.equal(res.status, 200);
  assert.equal(res.body.booking.rental_fee, 3000000);
  assert.equal(res.body.booking.estimated_price, 3000000);
  assert.equal(res.body.booking.unit_price_snapshot, 3000000);
  assert.equal(res.body.booking.duration_unit, "month");
  assert.equal(res.body.booking.duration_value, 1);
  assert.equal(res.body.booking.duration, 28);
  const insert = calls.find((c) => c.sql.startsWith("INSERT INTO bookings"));
  assert.ok(insert);
  assert.equal(insert.params[insert.sql.match(/\(([^)]*)\)/)[1].split(", ").indexOf("duration_unit")], "month");
});
