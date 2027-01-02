import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const sql = readdirSync("database/migrations").filter((f) => f.endsWith(".sql")).sort()
  .map((f) => readFileSync(`database/migrations/${f}`, "utf8")).join("\n");
const seed = readFileSync("database/seeds/01_data_awal.sql", "utf8");

test("migrasi tidak menghapus data", () => {
  assert.equal(/\b(DROP|TRUNCATE|DELETE\s+FROM)\b/i.test(sql), false);
});

test("migrasi menyiapkan tabel dan kolom penting", () => {
  for (const table of ["audit_log", "vehicles", "area_pages", "testimonials", "finance_cash_counts", "finance_periods", "customer_flags"]) {
    assert.match(sql, new RegExp("CREATE TABLE IF NOT EXISTS `" + table + "`"), table);
  }
  for (const column of ["role", "source_detail", "cancelled_by", "slug", "hourly_price", "monthly_price", "yearly_price", "duration_value", "rental_fee", "deposit_fee", "trip_ids", "hero_image", "attractions", "area_id"]) {
    assert.match(sql, new RegExp("`" + column + "`"), column);
  }
});

test("data awal: lima draft halaman area dan lima foto dokumentasi", () => {
  assert.equal((seed.match(/'draft',\s*0/g) || []).length, 5);
  for (let index = 1; index <= 5; index += 1) {
    assert.match(seed, new RegExp(`/images/testimonials/testimonial${index}\\.jpg`));
  }
});
