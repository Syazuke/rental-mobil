import {
  handle,
  HttpError,
  readJson,
  requireAdmin,
  text,
} from "@/lib/server/http";
import { query, transaction } from "@/lib/server/db";

const UNIT_STATUSES = ["available", "rented", "maintenance", "inactive"];
const BUSINESS_FIELDS = [
  "business_name",
  "tagline",
  "subtitle",
  "phone",
  "wa_number",
  "email",
  "address",
  "hours",
  "service_area",
  "description",
  "bank_name",
  "bank_account",
  "bank_holder",
  "payment_other",
];

async function saveUnit(body) {
  if (typeof body.active === "boolean" && body.unit_name === undefined) {
    await query("UPDATE units SET active = ? WHERE unit_id = ?", [
      body.active ? 1 : 0,
      text(body.unit_id, 20),
    ]);
    return { ok: true };
  }

  const price = Number(body.price);
  const name = text(body.unit_name, 150);
  if (!name) throw new HttpError(400, "Nama unit wajib diisi.");
  if (!Number.isInteger(price) || price <= 0 || price > 1000000000)
    throw new HttpError(400, "Harga unit harus bernilai positif (BR-02).");

  const image = text(body.image_url);
  const values = [
    name,
    Number(body.category_id) || 0,
    price,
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
    "availability_status",
    "transmission",
    "fuel",
    "seats",
    "description",
    "image_url",
  ];

  return transaction(async (conn) => {
    if (body.unit_id) {
      const [[unit]] = await conn.execute(
        "SELECT images FROM units WHERE unit_id = ? FOR UPDATE",
        [text(body.unit_id, 20)],
      );
      if (!unit) throw new HttpError(404, "Unit tidak ditemukan.");
      const images = JSON.parse(unit.images || "[]");
      await conn.execute(
        `UPDATE units SET ${columns.map((c) => `${c} = ?`).join(", ")}, images = ? WHERE unit_id = ?`,
        [
          ...values,
          JSON.stringify(images.includes(image) ? images : [image]),
          text(body.unit_id, 20),
        ],
      );
      return { unit_id: body.unit_id };
    }

    const [[last]] = await conn.execute(
      "SELECT MAX(CAST(SUBSTRING(unit_id, 5) AS UNSIGNED)) AS n FROM units FOR UPDATE",
    );
    const unitId = `UNT-${String((Number(last.n) || 0) + 1).padStart(3, "0")}`;
    await conn.execute(
      `INSERT INTO units (unit_id, ${columns.join(", ")}, images, doors, ac, range_km, service_type, features) VALUES (?, ${columns.map(() => "?").join(", ")}, ?, 4, 'Ya', '550 km', 'Lepas Kunci / Dengan Supir', ?)`,
      [
        unitId,
        ...values,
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
  const data = Object.fromEntries(
    BUSINESS_FIELDS.map((field) => [field, text(body[field], 1000)]),
  );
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
};

export const POST = handle(async (request, { params }) => {
  await requireAdmin();
  const { resource } = await params;
  if (!Object.hasOwn(ACTIONS, resource))
    throw new HttpError(404, "Tidak ditemukan.");
  return ACTIONS[resource](await readJson(request));
});
