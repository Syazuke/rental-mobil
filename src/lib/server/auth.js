import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { query } from "@/lib/server/db";

const COOKIE_NAME = "admin_session";
const SESSION_SECONDS = 60 * 60 * 8;

export const sha256 = (value) => createHash("sha256").update(value).digest("hex");

export async function createSession(userId) {
  const token = randomBytes(32).toString("hex");
  await query("DELETE FROM admin_sessions WHERE expires_at < NOW()");
  await query(
    "INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 8 HOUR))",
    [sha256(token), userId]
  );
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function getAdmin() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  const rows = await query(
    "SELECT u.user_id, u.username, u.role FROM admin_sessions s JOIN admin_users u ON u.user_id = s.user_id WHERE s.token_hash = ? AND s.expires_at > NOW()",
    [sha256(token)]
  );
  return rows[0] || null;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) await query("DELETE FROM admin_sessions WHERE token_hash = ?", [sha256(token)]);
  store.delete(COOKIE_NAME);
}