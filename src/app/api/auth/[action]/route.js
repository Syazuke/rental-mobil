import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { handle, HttpError, readJson, requireAdmin, text } from "@/lib/server/http";
import { createSession, destroySession, sha256 } from "@/lib/server/auth";
import { hashPassword, verifyPassword } from "@/lib/server/password.mjs";
import { query } from "@/lib/server/db";

const MAX_ATTEMPTS = 5;
const DEVICE_COOKIE = "admin_device";
let dummyHash;

async function login(request) {
  const body = await readJson(request);
  const username = text(body.username, 50).toLowerCase();
  const password = String(body.password ?? "");
  if (!username || !password || password.length > 200) throw new HttpError(401, "Username atau password salah.");

  const ip = request.headers.get("x-forwarded-for")?.split(",").pop().trim() || "local";
  const key = sha256(`${ip}|${username}`);
  await query(
    `INSERT INTO login_attempts (attempt_key, attempts, window_start) VALUES (?, 1, NOW())
     ON DUPLICATE KEY UPDATE
       attempts = IF(window_start < DATE_SUB(NOW(), INTERVAL 15 MINUTE), 1, attempts + 1),
       window_start = IF(attempts = 1, NOW(), window_start)`,
    [key]
  );
  const [attempt] = await query("SELECT attempts FROM login_attempts WHERE attempt_key = ?", [key]);
  if (attempt.attempts > MAX_ATTEMPTS) throw new HttpError(429, "Terlalu banyak percobaan. Coba lagi 15 menit lagi.");

  const [user] = await query("SELECT user_id, password_hash FROM admin_users WHERE username = ?", [username]);
  // Perangkat yang pernah berhasil login punya hitungan sendiri, agar orang lain tidak bisa menguncinya.
  const device = user && createHmac("sha256", user.password_hash).update("device").digest("hex");
  const store = await cookies();
  const known = Boolean(device) && store.get(DEVICE_COOKIE)?.value === device;
  const userKey = sha256(`${known ? "device" : "user"}|${username}`);
  await query("INSERT INTO login_attempts (attempt_key, attempts, window_start) VALUES (?, 1, NOW()) ON DUPLICATE KEY UPDATE attempts = IF(window_start < DATE_SUB(NOW(), INTERVAL 15 MINUTE), 1, attempts + 1), window_start = IF(attempts = 1, NOW(), window_start)", [userKey]);
  const [total] = await query("SELECT attempts FROM login_attempts WHERE attempt_key = ?", [userKey]);
  if (total.attempts > 20) throw new HttpError(429, "Akun dikunci sementara. Coba lagi 15 menit lagi.");

  dummyHash ||= await hashPassword("dummy-password");
  const valid = await verifyPassword(password, user?.password_hash || dummyHash);
  if (!user || !valid) throw new HttpError(401, "Username atau password salah.");

  await query("DELETE FROM login_attempts WHERE attempt_key = ?", [key]);
  await query("DELETE FROM login_attempts WHERE attempt_key = ?", [userKey]);
  await createSession(user.user_id);
  store.set(DEVICE_COOKIE, device, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth",
    maxAge: 60 * 60 * 24 * 180,
  });
  return { ok: true };
}

export const POST = handle(async (request, { params }) => {
  const { action } = await params;
  if (action === "login") return login(request);
  if (action === "logout") {
    await destroySession();
    return { ok: true };
  }
  throw new HttpError(404, "Tidak ditemukan.");
});

export const GET = handle(async (request, { params }) => {
  const { action } = await params;
  if (action !== "me") throw new HttpError(404, "Tidak ditemukan.");
  const admin = await requireAdmin();
  return { username: admin.username, role: admin.role };
});