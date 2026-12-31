import { createHash } from "node:crypto";
import { HttpError, audit } from "@/lib/server/http";
import { query, transaction } from "@/lib/server/db";
import {
  AREA_STATUSES,
  areaContentString,
  isAreaPageConfirmed,
  mapAreaPageRow,
  validateAreaPageInput,
} from "@/lib/domain/areaPages";

const AREA_COLUMNS = [
  "slug",
  "title",
  "meta_title",
  "meta_description",
  "area_name",
  "service_label",
  "unit_group",
  "intro",
  "unique_info",
  "highlights",
  "hero_image",
  "attractions",
  "status",
  "client_confirmed",
  "client_confirmation_source",
  "client_confirmed_at",
  "confirmed_content_hash",
  "published_at",
];

export function hashAreaContent(data) {
  return createHash("sha256").update(areaContentString(data), "utf8").digest("hex");
}

export function isConfirmedAreaPage(page) {
  return isAreaPageConfirmed(page, hashAreaContent);
}

export async function getPublishedAreaPages() {
  const rows = await query(
    "SELECT * FROM area_pages WHERE status = 'published' AND client_confirmed = 1 ORDER BY area_id",
  );
  return rows.map(mapAreaPageRow).filter(isConfirmedAreaPage);
}

export async function getAreaPageBySlug(slug) {
  const key = String(slug || "").trim();
  if (!key) return null;
  const rows = await query("SELECT * FROM area_pages WHERE slug = ? LIMIT 1", [key]);
  const page = mapAreaPageRow(rows[0]);
  if (!page || page.status !== "published" || !isConfirmedAreaPage(page)) return null;
  return page;
}

function confirmationSource(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 255);
}

export async function saveAreaPage(body = {}, admin) {
  return transaction(async (conn) => {
    const areaId = Number(body.area_id) || 0;
    const [existingRows] = await conn.execute("SELECT * FROM area_pages ORDER BY area_id FOR UPDATE");
    const existing = existingRows.map(mapAreaPageRow);
    const current = areaId ? existing.find((page) => page.area_id === areaId) : null;
    if (areaId && !current) throw new HttpError(404, "Halaman area tidak ditemukan.");

    const validation = validateAreaPageInput(body, {
      existingPages: existingRows,
      areaId: current?.area_id ?? null,
    });
    if (!validation.ok) throw new HttpError(400, validation.errors[0]);

    const status = AREA_STATUSES.includes(body.status) ? body.status : "draft";
    const source = confirmationSource(body.client_confirmation_source);
    const wantsConfirmation = Boolean(body.client_confirmed);
    if (wantsConfirmation && !source) {
      throw new HttpError(400, "Sumber konfirmasi klien wajib diisi.");
    }

    const contentHash = hashAreaContent(validation.data);
    const confirmed = wantsConfirmation;
    const confirmedSource = confirmed ? source : "";
    const confirmedAt = confirmed
      ? current?.client_confirmed && current.confirmed_content_hash === contentHash && current.client_confirmation_source === source
        ? current.client_confirmed_at
        : new Date()
      : null;
    const confirmedHash = confirmed ? contentHash : null;

    if (status === "published" && !confirmed) {
      throw new HttpError(400, "Halaman hanya bisa diterbitkan setelah dikonfirmasi klien.");
    }

    const publishedAt =
      status === "published" ? current?.published_at || new Date() : null;
    const highlights = JSON.stringify(validation.data.highlights);
    const attractions = JSON.stringify(validation.data.attractions);
    const values = [
      validation.data.slug,
      validation.data.title,
      validation.data.meta_title,
      validation.data.meta_description,
      validation.data.area_name,
      validation.data.service_label,
      validation.data.unit_group,
      validation.data.intro,
      validation.data.unique_info,
      highlights,
      validation.data.hero_image,
      attractions,
      status,
      confirmed ? 1 : 0,
      confirmedSource,
      confirmedAt,
      confirmedHash,
      publishedAt,
    ];

    try {
      if (current) {
        await conn.execute(
          `UPDATE area_pages SET ${AREA_COLUMNS.map((column) => `${column} = ?`).join(", ")} WHERE area_id = ?`,
          [...values, current.area_id],
        );
        await audit(conn, admin, "halaman_area", current.area_id, current, { ...validation.data, status, client_confirmed: confirmed, client_confirmation_source: confirmedSource });
        return { area_id: current.area_id };
      }
      const [result] = await conn.execute(
        `INSERT INTO area_pages (${AREA_COLUMNS.join(", ")}) VALUES (${AREA_COLUMNS.map(() => "?").join(", ")})`,
        values,
      );
      await audit(conn, admin, "halaman_area", result.insertId, null, { ...validation.data, status, client_confirmed: confirmed, client_confirmation_source: confirmedSource });
      return { area_id: result.insertId };
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        throw new HttpError(409, "Slug halaman area sudah dipakai.");
      }
      throw err;
    }
  });
}
