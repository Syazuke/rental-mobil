import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sql = readFileSync("database/legacy/migrasi-gabungan.sql", "utf8");
const hapusArea = readFileSync("database/migrations/0002_hapus_area.sql", "utf8");
const seed = readFileSync("database/seeds/01_data_awal.sql", "utf8");

test("migrasi gabungan tidak menghapus data", () => {
  assert.equal(/\b(DROP|TRUNCATE|DELETE)\b/i.test(sql), false);
});

test("migrasi gabungan menyiapkan semua tabel dan kolom v5 sampai v12", () => {
  for (const table of ["audit_log", "vehicles", "area_pages", "finance_cash_counts", "finance_periods"]) {
    assert.match(sql, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}`), table);
  }
  for (const column of ["role", "source_detail", "cancelled_by", "slug", "hourly_price", "monthly_price", "yearly_price", "duration_value", "rental_fee", "deposit_fee", "trip_ids"]) {
    assert.match(sql, new RegExp(`ADD COLUMN ${column} `), column);
  }
});

test("halaman area awal berupa lima draft yang belum terbit", () => {
  assert.equal((sql.match(/'draft',\s*0/g) || []).length, 5);
});

test("migrasi menambah kolom foto header, wisata, dan area dokumentasi secara aman", () => {
  for (const column of ["hero_image", "attractions", "area_id"]) {
    assert.match(sql, new RegExp(`ADD COLUMN ${column} `), column);
  }
  assert.match(sql, /CREATE TABLE IF NOT EXISTS testimonials/);
  for (let index = 1; index <= 5; index += 1) {
    assert.match(
      sql,
      new RegExp(`/images/testimonials/testimonial${index}\\.jpg`),
      `foto testimonial${index}.jpg harus dipertahankan`,
    );
  }
  assert.match(sql, /WHERE NOT EXISTS \(SELECT 1 FROM testimonials WHERE image_url/);
});

test("migrasi baru menghapus tabel area dan kolom area dokumentasi", () => {
  assert.match(hapusArea, /DROP TABLE IF EXISTS `area_pages`/);
  assert.match(hapusArea, /ALTER TABLE `testimonials` DROP INDEX `idx_testimonials_area`/);
  assert.match(hapusArea, /ALTER TABLE `testimonials` DROP COLUMN `area_id`/);
  assert.match(hapusArea, /information_schema\.STATISTICS/);
  assert.match(hapusArea, /information_schema\.COLUMNS/);
  assert.equal(/\barea_pages\b|\barea_id\b/.test(seed), false);
});
