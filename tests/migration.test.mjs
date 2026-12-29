import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

test("migrasi v6 menyiapkan audit log tanpa menghapus data", () => {
  const path = "database/migrasi-v6.sql";
  assert.equal(existsSync(path), true);
  const sql = readFileSync(path, "utf8");
  assert.equal(/\b(DROP|TRUNCATE|DELETE)\b/i.test(sql), false);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS audit_log/i);
});

test("migrasi v7 menyiapkan armada, sumber booking, dan pembatalan transaksi", () => {
  const path = "database/migrasi-v7.sql";
  assert.equal(existsSync(path), true);
  const sql = readFileSync(path, "utf8");
  assert.equal(/\b(DROP|TRUNCATE|DELETE)\b/i.test(sql), false);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS vehicles/i);
  assert.match(sql, /source_detail/i);
  assert.match(sql, /cancelled_by/i);
});

test("migrasi v9 menambahkan slug, tarif per jam, dan rincian biaya booking tanpa menghapus data", () => {
  const path = "database/migrasi-v9.sql";
  assert.equal(existsSync(path), true);
  const sql = readFileSync(path, "utf8");
  assert.equal(/\b(DROP|TRUNCATE|DELETE)\b/i.test(sql), false);
  assert.equal(sql.includes("75000"), false);
  assert.equal(sql.includes("150000"), false);
  assert.match(sql, /slug/i);
  assert.match(sql, /start_time/i);
  assert.match(sql, /address/i);
  assert.match(sql, /UNIQUE/i);
  assert.match(sql, /units/i);
  assert.match(sql, /hourly_price/i);
  assert.match(sql, /duration_unit/i);
  assert.match(sql, /duration_value/i);
  assert.match(sql, /rental_fee/i);
  assert.match(sql, /delivery_fee/i);
  assert.match(sql, /driver_fee/i);
  assert.match(sql, /deposit_fee/i);
  assert.match(sql, /UPDATE bookings/i);
  assert.match(readFileSync("database/schema.sql", "utf8"), /hourly_price/i);
});

test("migrasi v8 menyiapkan tabel halaman area dan lima draft unpublished", () => {
  const path = "database/migrasi-v8.sql";
  assert.equal(existsSync(path), true);
  const sql = readFileSync(path, "utf8");
  assert.equal(/\b(DROP|TRUNCATE|DELETE)\b/i.test(sql), false);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS area_pages/i);
  assert.match(sql, /client_confirmed/i);
  assert.match(sql, /confirmed_content_hash/i);
  for (const slug of [
    "sewa-mobil-tasikmalaya",
    "sewa-motor-tasikmalaya",
    "antar-jemput-stasiun",
    "sewa-mobil-ciamis",
    "sewa-mobil-garut",
  ]) {
    assert.match(sql, new RegExp(slug), `draft ${slug} harus tersedia`);
  }
  assert.equal((sql.match(/'draft',\s*0/g) || []).length, 5);
  assert.match(readFileSync("database/schema.sql", "utf8"), /area_pages/i);
});
