import { handle } from "@/lib/server/http";
import { getAdmin } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { billing } from "@/lib/domain/finance";
import { isPartnerBooking } from "@/lib/utils/format";
import { mapUnitRow, toPublicUnit } from "@/lib/domain/units";
import { parseBusinessData } from "@/lib/domain/business";
import { mapAreaPageRow } from "@/lib/domain/areaPages";
import { mapTestimonialRow } from "@/lib/domain/testimonials";
import { maskNik } from "@/lib/domain/privacy";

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
    ? await query("SELECT b.*, v.chassis FROM bookings b LEFT JOIN vehicles v ON REPLACE(v.plate, ' ', '') = REPLACE(b.plate_number, ' ', '') ORDER BY b.id DESC")
    : [];
  const areaPages = admin
    ? (await query("SELECT * FROM area_pages ORDER BY area_id")).map(mapAreaPageRow)
    : [];
  const testimonials = (
    await query(
      admin
        ? "SELECT * FROM testimonials ORDER BY sort_order, testimonial_id"
        : "SELECT * FROM testimonials WHERE active = 1 ORDER BY sort_order, testimonial_id",
    )
  )
    .map(mapTestimonialRow)
    .filter(Boolean);

  const ledger = admin ? await query("SELECT * FROM finance_transactions") : [];
  const extras = admin ? await query("SELECT * FROM finance_booking_extras") : [];
  const fleet = admin ? await query("SELECT * FROM vehicles ORDER BY plate") : [];
  const byBooking = new Map();
  for (const r of ledger) {
    if (!byBooking.has(r.booking_id)) byBooking.set(r.booking_id, []);
    byBooking.get(r.booking_id).push(r);
  }
  const payment = (b) => {
    const { total, paid, due, forfeited } = billing(b, byBooking.get(b.booking_id) || [], extras);
    const cancelled = ["Cancelled", "Rejected"].includes(b.booking_status);
    const payment_status = cancelled ? (paid - forfeited > 0 ? "Uang Ditahan" : "Batal") : total > 0 && due === 0 ? "Lunas" : paid > 0 ? "DP" : "Belum Bayar";
    return { total, paid, due, forfeited, payment_status };
  };

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const out = new Set(
    bookings
      .filter((b) => b.booking_status === "Confirmed" && b.start_date <= today && !isPartnerBooking({ history: JSON.parse(b.history || "[]") }))
      .map((b) => b.unit_id)
  );
  const availability = (u) => {
    if (!admin) return "available";
    if (u.availability_status === "maintenance") return "maintenance";
    return out.has(u.unit_id) ? "rented" : "available";
  };

  return {
    categories,
    units: units.map((u) => {
      if (!admin) return toPublicUnit(u);
      return {
        ...mapUnitRow(u),
        vehicles: fleet.filter((v) => v.unit_id === u.unit_id),
        availability_status: availability(u),
      };
    }),
    business: settings
      ? { ...parseBusinessData(settings.data), ...(!admin && { owner_wa: undefined }) }
      : null,
    areaPages,
    testimonials,
    bookings: bookings.map(({ id, created_at, nik, address, address_ktp, ...b }) => ({
      ...b,
      ...payment(b),
      nik_masked: maskNik(nik),
      vehicle_repaired: Boolean(b.vehicle_repaired),
      history: JSON.parse(b.history || "[]"),
    })),
  };
});
