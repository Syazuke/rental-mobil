import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sql = readFileSync("database/migrasi-gabungan.sql", "utf8");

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
