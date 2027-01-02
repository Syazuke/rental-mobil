import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const migrationFiles = readdirSync("database/migrations").filter((f) => f.endsWith(".sql")).sort();
const readMigrations = (files) => files
  .map((f) => readFileSync(`database/migrations/${f}`, "utf8")).join("\n");
const sql = readMigrations(migrationFiles);
const sqlTanpaHapusArea = readMigrations(migrationFiles.filter((f) => f !== "0002_hapus_area.sql"));
const hapusArea = readFileSync("database/migrations/0002_hapus_area.sql", "utf8");
const seed = readFileSync("database/seeds/01_data_awal.sql", "utf8");

test("migrasi tidak menghapus data", () => {
  assert.equal(/\b(DROP|TRUNCATE|DELETE\s+FROM)\b/i.test(sqlTanpaHapusArea), false);
});

test("migrasi menyiapkan tabel dan kolom penting", () => {
  for (const table of ["audit_log", "vehicles", "area_pages", "testimonials", "finance_cash_counts", "finance_periods", "customer_flags"]) {
    assert.match(sql, new RegExp("CREATE TABLE IF NOT EXISTS `" + table + "`"), table);
  }
  for (const column of ["role", "source_detail", "cancelled_by", "slug", "hourly_price", "monthly_price", "yearly_price", "duration_value", "rental_fee", "deposit_fee", "trip_ids", "hero_image", "attractions", "area_id"]) {
    assert.match(sql, new RegExp("`" + column + "`"), column);
  }
});

test("data awal: lima foto dokumentasi", () => {
  for (let index = 1; index <= 5; index += 1) {
    assert.match(seed, new RegExp(`/images/testimonials/testimonial${index}\\.jpg`));
  }
});

test("migrasi baru menghapus tabel area dan kolom area dokumentasi", () => {
  assert.match(hapusArea, /DROP TABLE IF EXISTS `area_pages`/);
  assert.match(hapusArea, /ALTER TABLE `testimonials` DROP INDEX `idx_testimonials_area`/);
  assert.match(hapusArea, /ALTER TABLE `testimonials` DROP COLUMN `area_id`/);
  assert.match(hapusArea, /information_schema\.STATISTICS/);
  assert.match(hapusArea, /information_schema\.COLUMNS/);
  assert.equal(/\barea_pages\b|\barea_id\b/.test(seed), false);
});

test("tidak ada file migrasi kosong, dan kolom rekanan dibuat", () => {
  for (const file of readdirSync("database/migrations")) assert.ok(readFileSync(`database/migrations/${file}`, "utf8").trim(), file);
  for (const column of ["partner_name", "partner_direction", "partner_cut"]) assert.match(sql, new RegExp("`" + column + "`"), column);
});
