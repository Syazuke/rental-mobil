import { test } from "node:test";
import assert from "node:assert/strict";
const { customerList } = await import("../src/lib/domain/customers.js");

const nik = "3278000000000001";
const sewa = (id, extra) => ({ booking_id: id, nik, phone_number: "081234567890", customer_name: "Uji", booking_status: "Completed", picked_up_at: "x", start_date: "2027-01-01", end_date: "2027-01-02", end_time: "08:00", returned_at: "2027-01-02 08:00:00", damage_note: "Aman", estimated_price: 0, ...extra });
const one = (data) => customerList(data)[0];

test("pelanggan lama tanpa masalah", () => {
  assert.equal(one({ bookings: [sewa("1")] }).status, "lama");
});

test("rusak, telat lewat toleransi, dan tunggakan tercatat otomatis", () => {
  assert.equal(one({ bookings: [sewa("1", { damage_note: "Rusak: bumper." })] }).status, "bermasalah");
  assert.equal(one({ bookings: [sewa("1", { returned_at: "2027-01-02 09:00:00" })] }).status, "lama");
  assert.equal(one({ bookings: [sewa("1", { returned_at: "2027-01-02 09:01:00" })] }).status, "bermasalah");
  assert.equal(one({ bookings: [sewa("1", { estimated_price: 100000 })] }).status, "bermasalah");
});

test("blacklist berlaku sampai dicabut, riwayat otomatis tetap ada", () => {
  const flag = { id: 1, nik, level: "blacklist", name: "Uji", phone_number: "", resolved_at: null };
  assert.equal(one({ bookings: [sewa("1")], flags: [flag] }).status, "blacklist");
  assert.equal(one({ bookings: [sewa("1")], flags: [{ ...flag, resolved_at: "2027-01-03" }] }).status, "lama");
});

test("sewa tanpa NIK digabung lewat HP hanya bila pemiliknya satu", () => {
  const tanpa = sewa("2", { nik: "" });
  assert.equal(customerList({ bookings: [sewa("1"), tanpa] }).length, 1);
  assert.equal(customerList({ bookings: [sewa("1"), sewa("3", { nik: "3278000000000002" }), tanpa] }).length, 3);
});
