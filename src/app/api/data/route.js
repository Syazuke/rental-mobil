import { handle } from "@/lib/server/http";
import { getAdmin } from "@/lib/server/auth";
import { query } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const admin = await getAdmin();
  const categories = await query(
    "SELECT category_id, category_name, description FROM categories ORDER BY category_id",
  );
  const units = await query("SELECT * FROM units ORDER BY unit_id");
  const [settings] = await query(
    "SELECT data FROM business_settings WHERE setting_id = 1",
  );
  const bookings = admin
    ? await query("SELECT * FROM bookings ORDER BY id DESC")
    : [];

  return {
    categories,
    units: units.map((u) => ({
      ...u,
      active: Boolean(u.active),
      features: JSON.parse(u.features || "[]"),
      images: JSON.parse(u.images || "[]"),
    })),
    business: settings ? JSON.parse(settings.data) : null,
    bookings: bookings.map(({ id, created_at, ...b }) => ({
      ...b,
      vehicle_repaired: Boolean(b.vehicle_repaired),
      history: JSON.parse(b.history || "[]"),
    })),
  };
});
