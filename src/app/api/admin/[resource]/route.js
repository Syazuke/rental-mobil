import {
  handle,
  HttpError,
  readJson,
  requireAdmin,
  text,
} from "@/lib/server/http";
import { query, transaction } from "@/lib/server/db";
import { uniqueSlug } from "@/lib/utils/slug";
import { serializeBusinessData } from "@/lib/domain/business";
import { saveAreaPage } from "@/lib/server/areaPages";

const UNIT_STATUSES = ["available", "rented", "maintenance", "inactive"];

function unitMoney(value) {
  if (value === undefined || value === null || value === "") return 0;
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0 || num > 1000000000) {
    throw new HttpError(400, "Harga unit harus berupa angka 0 atau lebih (BR-02).");
  }
  return num;
}

async function saveUnit(body) {
  if (typeof body.active === "boolean" && body.unit_name === undefined) {
    await query("UPDATE units SET active = ? WHERE unit_id = ?", [
      body.active ? 1 : 0,
      text(body.unit_id, 20),
    ]);
    return { ok: true };
  }

  const name = text(body.unit_name, 150);
  if (!name) throw new HttpError(400, "Nama unit wajib diisi.");
  const price = unitMoney(body.price);
  const hourlyPrice = unitMoney(body.hourly_price);

  const image = text(body.image_url);
  const values = [
    name,
    Number(body.category_id) || 0,
    price,
    hourlyPrice,
    text(body.service_type, 60) || "Lepas Kunci",
    UNIT_STATUSES.includes(body.availability_status)
      ? body.availability_status
      : "available",
    text(body.transmission, 30),
    text(body.fuel, 50),
    Number.parseInt(body.seats, 10) || 0,
    text(body.description, 2000),
    image,
  ];
  const columns = [
    "unit_name",
    "category_id",
    "price",
    "hourly_price",
    "service_type",
    "availability_status",
    "transmission",
    "fuel",
    "seats",
    "description",
    "image_url",
  ];

  return transaction(async (conn) => {
    if (body.unit_id) {
      const unitId = text(body.unit_id, 20);
      const [[unit]] = await conn.execute(
        "SELECT images, slug FROM units WHERE unit_id = ? FOR UPDATE",
        [unitId],
      );
      if (!unit) throw new HttpError(404, "Unit tidak ditemukan.");
      const images = JSON.parse(unit.images || "[]");
      let slug = String(unit.slug || "").trim();
      if (!slug) {
        const [others] = await conn.execute(
          "SELECT slug FROM units WHERE unit_id <> ?",
          [unitId],
        );
        slug = uniqueSlug(name, others.map((row) => row.slug));
      }
      await conn.execute(
        `UPDATE units SET ${columns.map((c) => `${c} = ?`).join(", ")}, slug = ?, images = ? WHERE unit_id = ?`,
        [
          ...values,
          slug,
          JSON.stringify(images.includes(image) ? images : [image]),
          unitId,
        ],
      );
      return { unit_id: unitId };
    }

    const [[last]] = await conn.execute(
      "SELECT MAX(CAST(SUBSTRING(unit_id, 5) AS UNSIGNED)) AS n FROM units FOR UPDATE",
    );
    const [existing] = await conn.execute("SELECT slug FROM units");
    const slug = uniqueSlug(name, existing.map((row) => row.slug));
    const unitId = `UNT-${String((Number(last.n) || 0) + 1).padStart(3, "0")}`;
    const insertColumns = ["unit_id", "slug", ...columns];
    const insertValues = [unitId, slug, ...values];
    await conn.execute(
      `INSERT INTO units (${insertColumns.join(", ")}, images, doors, ac, range_km, features) VALUES (${insertColumns.map(() => "?").join(", ")}, ?, 4, 'Ya', '550 km', ?)`,
      [
        ...insertValues,
        JSON.stringify([image]),
        JSON.stringify(["ABS", "Airbag", "AC Digital", "Bluetooth Audio"]),
      ],
    );
    return { unit_id: unitId };
  });
}

async function addCategory(body) {
  const name = text(body.category_name, 100);
  if (!name) throw new HttpError(400, "Nama kategori wajib diisi.");
  try {
    await query(
      "INSERT INTO categories (category_name, description) VALUES (?, ?)",
      [name, text(body.description)],
    );
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY")
      throw new HttpError(409, "Kategori sudah ada.");
    throw err;
  }
  return { ok: true };
}

async function saveBusiness(body) {
  const data = serializeBusinessData(body);
  await query(
    "INSERT INTO business_settings (setting_id, data) VALUES (1, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)",
    [JSON.stringify(data)],
  );
  return { ok: true };
}

const ACTIONS = {
  units: saveUnit,
  categories: addCategory,
  business: saveBusiness,
  areas: saveAreaPage,
};

export const POST = handle(async (request, { params }) => {
  await requireAdmin();
  const { resource } = await params;
  if (!Object.hasOwn(ACTIONS, resource))
    throw new HttpError(404, "Tidak ditemukan.");
  return ACTIONS[resource](await readJson(request));
});
