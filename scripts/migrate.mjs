// npm run db:migrate  : jalankan migrasi yang belum pernah masuk.
// npm run db:seed     : isi data awal, hanya untuk database baru.
import mysql from "mysql2/promise";
import { readdir, readFile } from "node:fs/promises";

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  charset: "utf8mb4",
  multipleStatements: true,
});

const sqlFiles = async (dir) => (await readdir(`database/${dir}`)).filter((f) => f.endsWith(".sql")).sort().map((f) => `${dir}/${f}`);
const read = (name) => readFile(`database/${name}`, "utf8");

async function applied() {
  await conn.query("CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(190) NOT NULL PRIMARY KEY, applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  const [rows] = await conn.query("SELECT name FROM schema_migrations");
  return new Set(rows.map((r) => r.name));
}

const record = (name) => conn.execute("INSERT IGNORE INTO schema_migrations (name) VALUES (?)", [name]);

// Kolom yang kurang pada tabel yang sudah ada. CREATE TABLE IF NOT EXISTS tidak menambahkannya.
async function missingColumns(sql) {
  const [rows] = await conn.query("SELECT table_name AS t, column_name AS c FROM information_schema.columns WHERE table_schema = DATABASE()");
  const have = new Map();
  for (const { t, c } of rows) {
    if (!have.has(t.toLowerCase())) have.set(t.toLowerCase(), new Set());
    have.get(t.toLowerCase()).add(c.toLowerCase());
  }
  const missing = [];
  for (const [, table, body] of sql.matchAll(/CREATE TABLE IF NOT EXISTS `(\w+)` \(([\s\S]*?)\r?\n\) ENGINE/g)) {
    const columns = have.get(table);
    if (!columns) continue;
    for (const [, column] of body.matchAll(/^\s*`(\w+)`/gm)) if (!columns.has(column)) missing.push(`${table}.${column}`);
  }
  return missing;
}

async function migrate() {
  const done = await applied();
  const [existing] = await conn.query("SHOW TABLES LIKE 'bookings'");
  const oldDatabase = done.size === 0 && existing.length > 0;
  const files = await sqlFiles("migrations");
  if (oldDatabase) {
    const missing = await missingColumns(await read(files[0]));
    if (missing.length) {
      throw new Error(`Struktur database lama tertinggal: ${missing.join(", ")}.\nBaca database/README.md bagian "Database lama". Belum ada yang diubah selain tabel schema_migrations.`);
    }
    // Database lama sudah berisi data: data awal tidak boleh dimasukkan lagi.
    for (const name of await sqlFiles("seeds")) await record(name);
  }
  let count = 0;
  for (const name of files) {
    if (done.has(name)) continue;
    await conn.query(await read(name));
    await record(name);
    console.log(`Migrasi: ${name}`);
    count += 1;
  }
  console.log(count ? `${count} migrasi dijalankan.` : "Database sudah terbaru.");
}

async function seed() {
  const done = await applied();
  const pending = (await sqlFiles("seeds")).filter((name) => !done.has(name));
  if (!pending.length) return console.log("Data awal sudah pernah dimasukkan.");
  if (![...done].some((name) => name.startsWith("seeds/"))) {
    const [[{ total }]] = await conn.query("SELECT COUNT(*) AS total FROM units");
    if (total > 0) throw new Error("Tabel units sudah berisi data. Data awal hanya untuk database baru.");
  }
  for (const name of pending) {
    await conn.beginTransaction();
    try {
      await conn.query(await read(name));
      await record(name);
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    }
    console.log(`Data awal: ${name}`);
  }
}

try {
  if (process.argv[2] === "seed") await seed();
  else await migrate();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await conn.end();
}
