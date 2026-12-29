// Menambah unit katalog v6 yang belum ada. Semua nonaktif sampai harga dan foto diisi.
// Jalankan: node --env-file=.env.local scripts/tambah-katalog.mjs
import mysql from "mysql2/promise";

const UNITS = [
  {"id": "KAT-022", "kategori": 1, "nama": "Toyota Innova Zenix", "transmisi": "Otomatis", "bbm": "Bensin / Hybrid", "kursi": 8, "pintu": 5, "ac": "Ya", "fitur": ["AC Double Blower", "Audio Bluetooth", "Charger USB", "Kamera Mundur", "ABS", "Airbag"]},
  {"id": "KAT-023", "kategori": 5, "nama": "Toyota HiAce Premio", "transmisi": "Manual", "bbm": "Diesel", "kursi": 12, "pintu": 5, "ac": "Ya", "fitur": ["AC Double Blower", "Audio Bluetooth", "Charger USB", "Kursi Reclining"]},
  {"id": "KAT-024", "kategori": 1, "nama": "Toyota Alphard", "transmisi": "Otomatis", "bbm": "Bensin / Hybrid", "kursi": 7, "pintu": 5, "ac": "Ya", "fitur": ["AC Dual Zone", "Audio Premium", "Captain Seat", "Pintu Geser Elektrik", "Airbag"]},
  {"id": "KAT-025", "kategori": 6, "nama": "Honda Vario 160", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 2, "pintu": 0, "ac": "Tidak", "fitur": ["2 Helm", "Jas Hujan", "Bagasi Bawah Jok"]},
  {"id": "KAT-026", "kategori": 6, "nama": "Honda PCX 160", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 2, "pintu": 0, "ac": "Tidak", "fitur": ["2 Helm", "Jas Hujan", "Bagasi Bawah Jok"]},
  {"id": "KAT-027", "kategori": 3, "nama": "Toyota Agya", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 5, "pintu": 5, "ac": "Ya", "fitur": ["AC", "Audio", "Dual SRS Airbag"]},
  {"id": "KAT-029", "kategori": 2, "nama": "Toyota Rush", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 7, "pintu": 5, "ac": "Ya", "fitur": ["AC Double Blower", "Audio Bluetooth", "Airbag", "ABS", "Sensor Parkir"]},
  {"id": "KAT-030", "kategori": 1, "nama": "Toyota Veloz", "transmisi": "Otomatis", "bbm": "Bensin / Hybrid", "kursi": 7, "pintu": 5, "ac": "Ya", "fitur": ["AC Double Blower", "Audio Bluetooth", "Airbag", "ABS", "Kamera Mundur"]},
  {"id": "KAT-036", "kategori": 3, "nama": "Daihatsu Ayla", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 5, "pintu": 5, "ac": "Ya", "fitur": ["AC", "Audio", "Dual SRS Airbag"]},
  {"id": "KAT-037", "kategori": 1, "nama": "Daihatsu Sigra", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 7, "pintu": 5, "ac": "Ya", "fitur": ["AC Double Blower", "Audio", "Airbag"]},
  {"id": "KAT-038", "kategori": 2, "nama": "Daihatsu Terios", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 7, "pintu": 5, "ac": "Ya", "fitur": ["AC Double Blower", "Audio Bluetooth", "Airbag", "ABS", "Sensor Parkir"]},
  {"id": "KAT-040", "kategori": 1, "nama": "Daihatsu Luxio", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 8, "pintu": 5, "ac": "Ya", "fitur": ["AC Double Blower", "Audio", "Pintu Geser", "Airbag"]},
  {"id": "KAT-050", "kategori": 1, "nama": "Suzuki Ertiga", "transmisi": "Otomatis", "bbm": "Bensin / Hybrid", "kursi": 7, "pintu": 5, "ac": "Ya", "fitur": ["AC Double Blower", "Audio Bluetooth", "Airbag", "ABS"]},
  {"id": "KAT-052", "kategori": 4, "nama": "Suzuki Carry Pick Up", "transmisi": "Manual", "bbm": "Bensin", "kursi": 3, "pintu": 2, "ac": "Tidak", "fitur": ["Bak Terbuka", "Ban Cadangan", "Sabuk Pengaman"]},
  {"id": "KAT-083", "kategori": 6, "nama": "Honda Genio", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 2, "pintu": 0, "ac": "Tidak", "fitur": ["2 Helm", "Jas Hujan", "Bagasi Bawah Jok"]},
  {"id": "KAT-084", "kategori": 6, "nama": "Honda Vario 125", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 2, "pintu": 0, "ac": "Tidak", "fitur": ["2 Helm", "Jas Hujan", "Bagasi Bawah Jok"]},
  {"id": "KAT-092", "kategori": 6, "nama": "Yamaha Mio M3", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 2, "pintu": 0, "ac": "Tidak", "fitur": ["2 Helm", "Jas Hujan", "Bagasi Bawah Jok"]},
  {"id": "KAT-094", "kategori": 6, "nama": "Yamaha Fazzio", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 2, "pintu": 0, "ac": "Tidak", "fitur": ["2 Helm", "Jas Hujan", "Bagasi Bawah Jok"]},
  {"id": "KAT-097", "kategori": 6, "nama": "Yamaha Aerox", "transmisi": "Otomatis", "bbm": "Bensin", "kursi": 2, "pintu": 0, "ac": "Tidak", "fitur": ["2 Helm", "Jas Hujan", "Bagasi Bawah Jok"]},
];
const FOTO_SEMENTARA = "/images/logo-arshaka-putra-pratama.jpeg";

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
});

let added = 0;
for (const u of UNITS) {
  const slug = u.nama.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const [[found]] = await conn.execute("SELECT unit_id FROM units WHERE unit_id = ? OR unit_name = ? OR slug = ?", [u.id, u.nama, slug]);
  if (found) continue;
  await conn.execute(
    `INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, transmission, fuel, seats, doors, ac, range_km, service_type, features, images, image_url, availability_status, active)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, '', 'Lepas Kunci', ?, ?, ?, 'available', 0)`,
    [u.id, u.kategori, u.nama, slug, `${u.nama}. Konfirmasikan harga dan ketersediaan ke admin.`, u.transmisi, u.bbm, u.kursi, u.pintu, u.ac, JSON.stringify(u.fitur), JSON.stringify([FOTO_SEMENTARA]), FOTO_SEMENTARA]
  );
  added++;
}
console.log(`Unit ditambahkan: ${added}, dilewati karena sudah ada: ${UNITS.length - added}`);
await conn.end();
