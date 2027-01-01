import { createHash, timingSafeEqual } from "node:crypto";
import { handle, HttpError } from "@/lib/server/http";
import { sheetReport } from "@/lib/server/sheetData";

export const dynamic = "force-dynamic";

const digest = (value) => createHash("sha256").update(value).digest();

function roleOf(token) {
  const keys = { owner: process.env.SHEET_OWNER_TOKEN, admin: process.env.SHEET_ADMIN_TOKEN };
  return Object.keys(keys).find((role) => keys[role]?.length >= 32 && timingSafeEqual(digest(token), digest(keys[role])));
}

export const GET = handle(async (request) => {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "") || "";
  const role = roleOf(token);
  if (!role) throw new HttpError(401, "Token spreadsheet tidak valid.");

  const now = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }).slice(0, 7);
  const month = new URL(request.url).searchParams.get("month") || now;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new HttpError(400, "Bulan tidak valid.");

  return { month, sheets: await sheetReport(role, month) };
});