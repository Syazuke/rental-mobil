import { cache } from "react";
import { HttpError, audit } from "@/lib/server/http";
import { query, transaction } from "@/lib/server/db";
import {
  mapTestimonialRow,
  validateTestimonialInput,
} from "@/lib/domain/testimonials";

export const getActiveTestimonials = cache(async () => {
  const rows = await query(
    "SELECT * FROM testimonials WHERE active = 1 ORDER BY sort_order, testimonial_id",
  );
  return rows
    .map(mapTestimonialRow)
    .filter((item) => item && item.active);
});

export async function getAllTestimonials() {
  const rows = await query(
    "SELECT * FROM testimonials ORDER BY sort_order, testimonial_id",
  );
  return rows.map(mapTestimonialRow).filter(Boolean);
}

export async function saveTestimonial(body = {}, admin) {
  return transaction(async (conn) => {
    const [areaRows] = await conn.execute(
      "SELECT area_id FROM area_pages ORDER BY area_id",
    );
    const areaIds = areaRows.map((row) => Number(row.area_id));
    const testimonialId = Number(body.testimonial_id) || 0;
    const validation = validateTestimonialInput(body, { areaIds });
    if (!validation.ok) throw new HttpError(400, validation.errors[0]);
    const data = validation.data;

    let existing = null;
    if (testimonialId) {
      const [[row]] = await conn.execute(
        "SELECT * FROM testimonials WHERE testimonial_id = ? FOR UPDATE",
        [testimonialId],
      );
      if (!row) throw new HttpError(404, "Dokumentasi tidak ditemukan.");
      existing = row;
    }

    const values = [
      data.title,
      data.location,
      data.handover_date,
      data.image_url,
      data.area_id,
      data.active ? 1 : 0,
      data.sort_order,
    ];

    if (existing) {
      await conn.execute(
        "UPDATE testimonials SET title = ?, location = ?, handover_date = ?, image_url = ?, area_id = ?, active = ?, sort_order = ? WHERE testimonial_id = ?",
        [...values, testimonialId],
      );
      await audit(
        conn,
        admin,
        "dokumentasi",
        testimonialId,
        mapTestimonialRow(existing),
        data,
      );
      return { testimonial_id: testimonialId };
    }

    const [result] = await conn.execute(
      "INSERT INTO testimonials (title, location, handover_date, image_url, area_id, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)",
      values,
    );
    await audit(conn, admin, "dokumentasi", result.insertId, null, data);
    return { testimonial_id: result.insertId };
  });
}
