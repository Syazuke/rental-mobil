import { handle, requireAdmin } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const { role } = await requireAdmin();
  return { url: (role === "owner" ? process.env.SHEET_OWNER_URL : process.env.SHEET_ADMIN_URL) || "" };
});