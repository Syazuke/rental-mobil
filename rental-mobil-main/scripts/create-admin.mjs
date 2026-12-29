import mysql from "mysql2/promise";
import { createInterface } from "node:readline/promises";
import { hashPassword } from "../src/lib/server/password.mjs";

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
let muted = false;
rl._writeToOutput = (chunk) => {
  if (!muted) process.stdout.write(chunk);
};

const lines = rl[Symbol.asyncIterator]();

async function ask(label, hidden = false) {
  process.stdout.write(label);
  muted = hidden;
  const { value } = await lines.next();
  muted = false;
  if (hidden) process.stdout.write("\n");
  return value ?? "";
}

const username = (await ask("Username admin: ")).trim().toLowerCase();
const role = (await ask("Peran (owner/admin, kosongkan jika tidak diubah): ")).trim().toLowerCase();
const password = await ask("Password (min. 10 karakter): ", true);
const confirmation = await ask("Ulangi password: ", true);
rl.close();

if (username.length < 3 || username.length > 50) throw new Error("Username harus 3-50 karakter.");
if (password.length < 10 || password.length > 200) throw new Error("Password harus 10-200 karakter.");
if (role && !["owner", "admin"].includes(role)) throw new Error("Peran harus owner atau admin.");
if (password !== confirmation) throw new Error("Password tidak sama.");

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
});

await conn.execute(
  "INSERT INTO admin_users (username, password_hash, role) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = IF(?, VALUES(role), role)",
  [username, await hashPassword(password), role || "admin", role ? 1 : 0]
);
await conn.execute("DELETE s FROM admin_sessions s JOIN admin_users u ON u.user_id = s.user_id WHERE u.username = ?", [username]);
await conn.end();
console.log(`Akun "${username}" berhasil disimpan.`);