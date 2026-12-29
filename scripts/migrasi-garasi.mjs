// Kolom data STNK untuk garasi. Aman dijalankan berulang.
// Jalankan: node --env-file=.env.local scripts/migrasi-garasi.mjs
import mysql from "mysql2/promise";

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
});
const COLUMNS = { engine_no: "VARCHAR(30)", color: "VARCHAR(30)", year: "SMALLINT", stnk_name: "VARCHAR(100)", tax_due: "VARCHAR(10)", stnk_expiry: "VARCHAR(10)", note: "VARCHAR(255)" };
const [rows] = await conn.query("SHOW COLUMNS FROM vehicles");
const have = new Set(rows.map((r) => r.Field));
for (const [name, type] of Object.entries(COLUMNS)) {
  if (!have.has(name)) await conn.query(`ALTER TABLE vehicles ADD COLUMN ${name} ${type} NULL`);
}
console.log("Kolom garasi siap.");
await conn.end();
