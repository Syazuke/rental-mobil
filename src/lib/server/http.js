import { hasFullAccess } from "@/lib/domain/roles";
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/server/auth";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function handle(fn) {
  return async (request, context) => {
    try {
      const data = await fn(request, context);
      return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
    } catch (err) {
      if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
      console.error(err);
      return NextResponse.json({ error: "Terjadi kesalahan pada server." }, { status: 500 });
    }
  };
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new HttpError(401, "Sesi berakhir. Silakan login ulang.");
  return admin;
}

export async function readJson(request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    throw new HttpError(415, "Format permintaan tidak didukung.");
  }
  try {
    const body = await request.json();
    if (body && typeof body === "object") return body;
  } catch {}
  throw new HttpError(400, "Data tidak valid.");
}

export const text = (value, max = 255) => String(value ?? "").trim().slice(0, max);
export const requireFullAccess = (admin, what) => {
  if (!hasFullAccess(admin.role)) throw new HttpError(403, `Akun ini tidak bisa ${what}.`);
};

// Jejak perubahan: hanya ditambah, tidak pernah diubah oleh aplikasi.
export const audit = (conn, admin, action, ref, before, after) =>
  conn.execute("INSERT INTO audit_log (username, action, ref, before_data, after_data) VALUES (?, ?, ?, ?, ?)", [admin.username, action, String(ref), JSON.stringify(before ?? null), JSON.stringify(after ?? null)]);
