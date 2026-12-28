import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

test("migrasi v6 menambahkan slug dan kolom booking tanpa menghapus data", () => {
  const path = "database/migrasi-v6.sql";
  assert.equal(existsSync(path), true);
  const sql = readFileSync(path, "utf8");
  assert.equal(/\b(DROP|TRUNCATE|DELETE)\b/i.test(sql), false);
  assert.match(sql, /slug/i);
  assert.match(sql, /start_time/i);
  assert.match(sql, /address/i);
  assert.match(sql, /UNIQUE/i);
});
