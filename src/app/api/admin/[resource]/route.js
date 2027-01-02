import {
  handle,
  HttpError,
  readJson,
  audit,
  requireFullAccess,
  requireAdmin,
  text,
} from "@/lib/server/http";
import { transaction } from "@/lib/server/db";
import { isValidDateStr } from "@/lib/utils/format";
import { uniqueSlug } from "@/lib/utils/slug";
import { serializeBusinessData } from "@/lib/domain/business";
import { saveAreaPage } from "@/lib/server/areaPages";
import { saveTestimonial } from "@/lib/server/testimonials";

const UNIT_STATUSES = ["available", "rented", "maintenance", "inactive"];

function unitMoney(value) {
  if (value === undefined || value === null || value === "") return 0;
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0 || num > 1000000000) {
    throw new HttpError(400, "Harga unit harus berupa angka 0 atau lebih (BR-02).");
  }
  return num;
}

async function saveUnit(body, admin) {
  if (typeof body.active === "boolean" && body.unit_name === undefined) {
    const unitId = text(body.unit_id, 20);
    return transaction(async (conn) => {
      const [[old]] = await conn.execute("SELECT active FROM units WHERE unit_id = ? FOR UPDATE", [unitId]);
      if (!old) throw new HttpError(404, "Unit tidak ditemukan.");
      await conn.execute("UPDATE units SET active = ? WHERE unit_id = ?", [body.active ? 1 : 0, unitId]);
      await audit(conn, admin, "status_unit", unitId, { active: Boolean(old.active) }, { active: body.active });
      return { ok: true };
    });
  }

  const name = text(body.unit_name, 150);
  if (!name) throw new HttpError(400, "Nama unit wajib diisi.");
  const price = unitMoney(body.price);
  const hourlyPrice = unitMoney(body.hourly_price);
  const monthlyPrice = unitMoney(body.monthly_price);
  const yearlyPrice = unitMoney(body.yearly_price);

  const image = text(body.image_url);
  const values = [
    name,
    Number(body.category_id) || 0,
    price,
    hourlyPrice,
    monthlyPrice,
    yearlyPrice,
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
    "monthly_price",
    "yearly_price",
    "service_type",
    "availability_status",
    "transmission",
    "fuel",
    "seats",
    "description",
    "image_url",
  ];

  // Spesifikasi hanya diubah bila dikirim form.
  if (Array.isArray(body.features)) {
    columns.push("features", "ac", "doors");
    values.push(JSON.stringify(body.features.map((f) => text(f, 60)).filter(Boolean).slice(0, 30)), body.ac === "Tidak" ? "Tidak" : "Ya", Number.parseInt(body.doors, 10) || 0);
  }

  return transaction(async (conn) => {
    const [[category]] = await conn.execute("SELECT category_id FROM categories WHERE category_id = ?", [Number(body.category_id) || 0]);
    if (!category) throw new HttpError(400, "Pilih kategori yang valid.");
    if (body.unit_id) {
      const unitId = text(body.unit_id, 20);
      const [[unit]] = await conn.execute(
        "SELECT images, slug, price, hourly_price, monthly_price, yearly_price FROM units WHERE unit_id = ? FOR UPDATE",
        [unitId],
      );
      if (!unit) throw new HttpError(404, "Unit tidak ditemukan.");
      const priceChanged = Number(unit.price) !== price
        || Number(unit.hourly_price || 0) !== hourlyPrice
        || Number(unit.monthly_price || 0) !== monthlyPrice
        || Number(unit.yearly_price || 0) !== yearlyPrice;
      if (priceChanged) {
        requireFullAccess(admin, "mengubah harga unit");
        await audit(
          conn,
          admin,
          "harga_unit",
          unitId,
          { price: unit.price, hourly_price: unit.hourly_price, monthly_price: unit.monthly_price, yearly_price: unit.yearly_price },
          { price, hourly_price: hourlyPrice, monthly_price: monthlyPrice, yearly_price: yearlyPrice },
        );
      }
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
          // Foto baru ditaruh di depan; foto asli unit tetap disimpan.
          JSON.stringify(images.includes(image) ? images : [image, ...images.filter((i) => i.startsWith("/images/units/"))]),
          unitId,
        ],
      );
      return { unit_id: unitId };
    }

    requireFullAccess(admin, "menambah unit");
    const [[last]] = await conn.execute(
      "SELECT MAX(CAST(SUBSTRING(unit_id, 5) AS UNSIGNED)) AS n FROM units FOR UPDATE",
    );
    const [existing] = await conn.execute("SELECT slug FROM units");
    const slug = uniqueSlug(name, existing.map((row) => row.slug));
    const unitId = `UNT-${String((Number(last.n) || 0) + 1).padStart(3, "0")}`;
    const defaults = { images: JSON.stringify([image]), range_km: "550 km" };
    if (!columns.includes("features")) Object.assign(defaults, { doors: 4, ac: "Ya", features: JSON.stringify(["ABS", "Airbag", "AC Digital", "Bluetooth Audio"]) });
    const insertColumns = ["unit_id", "slug", ...columns, ...Object.keys(defaults)];
    await conn.execute(
      `INSERT INTO units (${insertColumns.join(", ")}) VALUES (${insertColumns.map(() => "?").join(", ")})`,
      [unitId, slug, ...values, ...Object.values(defaults)],
    );
    return { unit_id: unitId };
  });
}

async function addCategory(body, admin) {
  const name = text(body.category_name, 100);
  if (!name) throw new HttpError(400, "Nama kategori wajib diisi.");
  try {
    await transaction(async (conn) => {
      const description = text(body.description);
      const [result] = await conn.execute(
        "INSERT INTO categories (category_name, description) VALUES (?, ?)",
        [name, description],
      );
      await audit(conn, admin, "tambah_kategori", result.insertId, null, { name, description });
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY")
      throw new HttpError(409, "Kategori sudah ada.");
    throw err;
  }
  return { ok: true };
}

async function saveBusiness(body, admin) {
  requireFullAccess(admin, "mengubah data usaha dan rekening");
  const data = serializeBusinessData(body);
  await transaction(async (conn) => {
    const [[old]] = await conn.execute("SELECT data FROM business_settings WHERE setting_id = 1 FOR UPDATE");
    await audit(conn, admin, "data_usaha", 1, old ? JSON.parse(old.data) : null, data);
    await conn.execute(
      "INSERT INTO business_settings (setting_id, data) VALUES (1, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)",
      [JSON.stringify(data)],
    );
  });
  return { ok: true };
}

async function saveVehicle(body, admin) {
  const plate = text(body.plate, 15).replace(/\s+/g, "").toUpperCase();
  if (!plate || !["Milik", "Titipan", "Rekanan"].includes(body.ownership)) throw new HttpError(400, "Plat dan status kepemilikan wajib diisi.");
  const data = {
    chassis: text(body.chassis, 30).toUpperCase() || null,
    unit_id: text(body.unit_id, 20),
    ownership: body.ownership,
    engine_no: text(body.engine_no, 30).toUpperCase() || null,
    color: text(body.color, 30) || null,
    year: Number.parseInt(body.year, 10) || null,
    stnk_name: text(body.stnk_name, 100) || null,
    tax_due: text(body.tax_due, 10) || null,
    stnk_expiry: text(body.stnk_expiry, 10) || null,
    note: text(body.note, 255) || null,
  };
  // Hanya diubah bila dikirim, supaya penanda bengkel tidak terhapus.
  if (typeof body.maintenance === "boolean") data.maintenance = body.maintenance ? 1 : 0;
  if (data.year && (data.year < 1980 || data.year > new Date().getFullYear() + 1)) throw new HttpError(400, "Tahun kendaraan tidak valid.");
  for (const date of [data.tax_due, data.stnk_expiry]) {
    if (date && !isValidDateStr(date)) throw new HttpError(400, "Tanggal pajak atau STNK tidak valid.");
  }
  return transaction(async (conn) => {
    const [[unit]] = await conn.execute("SELECT unit_id FROM units WHERE unit_id = ?", [data.unit_id]);
    if (!unit) throw new HttpError(400, "Pilih model unit.");
    const [[old]] = await conn.execute("SELECT * FROM vehicles WHERE plate = ? FOR UPDATE", [plate]);
    if (old && body.isNew) throw new HttpError(400, "Plat sudah terdaftar. Tekan Ubah pada daftar.");
    if (old && old.ownership !== data.ownership) requireFullAccess(admin, "mengubah status kepemilikan");
    // Tanpa cek ini, ON DUPLICATE KEY menimpa mobil lain yang no. rangkanya sama.
    if (data.chassis) {
      const [[used]] = await conn.execute("SELECT plate FROM vehicles WHERE chassis = ? AND plate <> ? FOR UPDATE", [data.chassis, plate]);
      if (used) throw new HttpError(409, `No. rangka sudah dipakai ${used.plate}.`);
    }
    const keys = Object.keys(data);
    await conn.execute(`INSERT INTO vehicles (plate, ${keys.join(", ")}) VALUES (?${", ?".repeat(keys.length)}) ON DUPLICATE KEY UPDATE ${keys.map((k) => `${k} = VALUES(${k})`).join(", ")}`, [plate, ...Object.values(data)]);
    await audit(conn, admin, "kendaraan", plate, old || null, data);
    return { ok: true };
  });
}

const ACTIONS = {
  vehicles: saveVehicle,
  units: saveUnit,
  categories: addCategory,
  business: saveBusiness,
  areas: saveAreaPage,
  testimonials: saveTestimonial,
};

export const POST = handle(async (request, { params }) => {
  const admin = await requireAdmin();
  const { resource } = await params;
  if (!Object.hasOwn(ACTIONS, resource))
    throw new HttpError(404, "Tidak ditemukan.");
  return ACTIONS[resource](await readJson(request), admin);
});
