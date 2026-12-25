import mysql from "mysql2/promise";
import { readFile } from "node:fs/promises";

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  multipleStatements: true,
});

await conn.query(await readFile("database/schema.sql", "utf8"));
await conn.query(await readFile("database/seed.sql", "utf8"));

const [tables] = await conn.query("SHOW TABLES");
const [[units]] = await conn.query("SELECT COUNT(*) AS total FROM units");
console.log(`Tabel: ${tables.length}, unit: ${units.total}`);
await conn.end();