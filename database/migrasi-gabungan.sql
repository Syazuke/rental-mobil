-- Gabungan migrasi v5 sampai v16. Aman diimpor walaupun sebagian sudah pernah masuk, dan aman diulang.
-- Syarat: schema.sql, finance.sql, dan migrasi-v4.sql sudah pernah diimpor. Backup dulu, pilih database rental_mobil, lalu Import.
-- Hasil query terakhir yang kosong berarti aman. Kalau ada baris, periksa booking itu secara manual.

-- v5: peran admin
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'admin_users' AND COLUMN_NAME = 'role') = 0,
  'ALTER TABLE admin_users ADD COLUMN role VARCHAR(10) NOT NULL DEFAULT ''admin''', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- v6: jejak perubahan
CREATE TABLE IF NOT EXISTS audit_log (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  username VARCHAR(50) NOT NULL,
  action VARCHAR(30) NOT NULL,
  ref VARCHAR(40) NOT NULL,
  before_data LONGTEXT,
  after_data LONGTEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- v7: armada, sumber booking, pembatalan transaksi
CREATE TABLE IF NOT EXISTS vehicles (
  plate VARCHAR(15) NOT NULL PRIMARY KEY,
  chassis VARCHAR(30) NULL UNIQUE,
  unit_id VARCHAR(20) NOT NULL,
  ownership VARCHAR(10) NOT NULL DEFAULT 'Milik'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'source') = 0,
  'ALTER TABLE bookings ADD COLUMN source VARCHAR(20) NOT NULL DEFAULT ''''', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'source_detail') = 0,
  'ALTER TABLE bookings ADD COLUMN source_detail VARCHAR(100) NOT NULL DEFAULT ''''', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'returned_at') = 0,
  'ALTER TABLE bookings ADD COLUMN returned_at DATETIME NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'damage_note') = 0,
  'ALTER TABLE bookings ADD COLUMN damage_note VARCHAR(500) NOT NULL DEFAULT ''''', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'finance_transactions' AND COLUMN_NAME = 'cancelled_by') = 0,
  'ALTER TABLE finance_transactions ADD COLUMN cancelled_by VARCHAR(50) NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'finance_transactions' AND COLUMN_NAME = 'cancelled_at') = 0,
  'ALTER TABLE finance_transactions ADD COLUMN cancelled_at DATETIME NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- v8: halaman area
CREATE TABLE IF NOT EXISTS area_pages (
  area_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(180) NOT NULL,
  title VARCHAR(150) NOT NULL,
  meta_title VARCHAR(90) NOT NULL DEFAULT '',
  meta_description VARCHAR(180) NOT NULL DEFAULT '',
  area_name VARCHAR(100) NOT NULL DEFAULT '',
  service_label VARCHAR(80) NOT NULL DEFAULT '',
  unit_group VARCHAR(10) NOT NULL DEFAULT 'all',
  intro TEXT,
  unique_info TEXT,
  highlights LONGTEXT,
  hero_image VARCHAR(255) NOT NULL DEFAULT '',
  attractions LONGTEXT,
  status VARCHAR(12) NOT NULL DEFAULT 'draft',
  client_confirmed TINYINT(1) NOT NULL DEFAULT 0,
  client_confirmation_source VARCHAR(255) NOT NULL DEFAULT '',
  client_confirmed_at DATETIME NULL,
  confirmed_content_hash CHAR(64) NULL,
  published_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_area_pages_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO area_pages
  (slug, title, meta_title, meta_description, area_name, service_label, unit_group, intro, unique_info, highlights, status, client_confirmed)
VALUES
  (
    'sewa-mobil-tasikmalaya',
    'Sewa Mobil Tasikmalaya',
    'Sewa Mobil Tasikmalaya Harian dan Rombongan',
    'Sewa mobil di Tasikmalaya untuk perjalanan harian, keluarga, dan usaha. Ketersediaan unit dan total biaya dikonfirmasi admin sebelum pembayaran.',
    'Tasikmalaya',
    'Sewa Mobil',
    'mobil',
    'Pilihan sewa mobil harian untuk perjalanan dalam Kota Tasikmalaya, keluarga, dan kebutuhan usaha dengan proses pemesanan yang dikonfirmasi admin.',
    'Halaman ini membahas kebutuhan sewa mobil harian di Kota Tasikmalaya, termasuk perjalanan kerja, keluarga, dan kunjungan usaha. Titik serah terima, ketersediaan unit, serta total biaya tidak dijanjikan otomatis dan selalu dikonfirmasi admin melalui WhatsApp sebelum pembayaran.',
    '["Perjalanan harian dalam Kota Tasikmalaya","Kebutuhan keluarga dan kunjungan usaha","Ketersediaan dan biaya dikonfirmasi admin"]',
    'draft',
    0
  ),
  (
    'sewa-motor-tasikmalaya',
    'Sewa Motor Tasikmalaya',
    'Sewa Motor Tasikmalaya Harian untuk Mobilitas Kota',
    'Sewa motor di Tasikmalaya untuk mobilitas harian dan perjalanan singkat. Ketersediaan unit, syarat sewa, dan biaya dikonfirmasi admin sebelum pembayaran.',
    'Tasikmalaya',
    'Sewa Motor',
    'motor',
    'Layanan sewa motor untuk mobilitas harian di Tasikmalaya dengan syarat penyewa dan ketersediaan unit yang diperiksa admin sebelum pemesanan disetujui.',
    'Halaman ini khusus membahas sewa motor untuk perjalanan harian di wilayah Tasikmalaya, seperti aktivitas kerja, kuliah, dan keperluan singkat lainnya. Penyewa perlu memiliki SIM C aktif untuk lepas kunci, dan admin akan mengonfirmasi unit, tarif, serta kelengkapan serah terima melalui WhatsApp.',
    '["Mobilitas harian di wilayah Tasikmalaya","Sewa lepas kunci dengan SIM C aktif","Unit dan tarif dikonfirmasi admin"]',
    'draft',
    0
  ),
  (
    'antar-jemput-stasiun',
    'Antar Jemput Stasiun',
    'Antar Jemput Stasiun Tasikmalaya dan Sekitarnya',
    'Layanan antar jemput penumpang dari dan ke Stasiun Tasikmalaya. Jadwal penjemputan, titik temu, dan biaya dikonfirmasi admin melalui WhatsApp.',
    'Tasikmalaya dan sekitarnya',
    'Antar Jemput',
    'mobil',
    'Informasi layanan antar jemput penumpang yang menghubungkan Stasiun Tasikmalaya dengan alamat tujuan atau titik temu yang disepakati bersama admin.',
    'Halaman ini membahas layanan antar jemput penumpang dari dan menuju Stasiun Tasikmalaya, termasuk penyesuaian waktu dengan jadwal kereta. Lokasi jemput, jumlah penumpang, ketersediaan kendaraan, dan biaya perjalanan dikonfirmasi admin terlebih dahulu agar tidak terjadi kesalahan jadwal.',
    '["Penjemputan dari Stasiun Tasikmalaya","Pengantaran ke alamat atau titik temu","Jadwal dan biaya dikonfirmasi admin"]',
    'draft',
    0
  ),
  (
    'sewa-mobil-ciamis',
    'Sewa Mobil Ciamis',
    'Sewa Mobil Ciamis untuk Perjalanan Harian dan Luar Kota',
    'Sewa mobil untuk kebutuhan perjalanan di Ciamis dan sekitarnya. Ketersediaan unit, lokasi serah terima, dan total biaya dikonfirmasi admin sebelum pembayaran.',
    'Ciamis',
    'Sewa Mobil',
    'mobil',
    'Layanan sewa mobil bagi pelanggan di Ciamis untuk perjalanan harian, keluarga, maupun perjalanan ke luar kota dengan konfirmasi admin terlebih dahulu.',
    'Halaman ini membahas kebutuhan sewa mobil untuk perjalanan yang dimulai atau berakhir di wilayah Ciamis, termasuk rute menuju Tasikmalaya, Banjar, atau Pangandaran. Lokasi serah terima, ketersediaan unit, dan total biaya bergantung pada jadwal yang dikonfirmasi admin melalui WhatsApp.',
    '["Perjalanan harian dan keluarga di Ciamis","Rute luar kota sesuai kesepakatan","Lokasi serah terima dikonfirmasi admin"]',
    'draft',
    0
  ),
  (
    'sewa-mobil-garut',
    'Sewa Mobil Garut',
    'Sewa Mobil Garut untuk Perjalanan Wisata dan Keluarga',
    'Sewa mobil untuk perjalanan di Garut dan sekitarnya. Ketersediaan unit, titik jemput, dan total biaya dikonfirmasi admin sebelum pembayaran.',
    'Garut',
    'Sewa Mobil',
    'mobil',
    'Pilihan sewa mobil bagi pelanggan di Garut untuk perjalanan wisata, keluarga, dan keperluan usaha dengan proses konfirmasi unit oleh admin.',
    'Halaman ini membahas sewa mobil untuk perjalanan yang dimulai atau berakhir di wilayah Garut, seperti kunjungan wisata, acara keluarga, dan keperluan usaha. Titik jemput, rute, ketersediaan unit, serta total biaya selalu dikonfirmasi admin melalui WhatsApp sebelum pelanggan melakukan pembayaran.',
    '["Perjalanan wisata dan keluarga di Garut","Titik jemput sesuai kesepakatan","Ketersediaan unit dikonfirmasi admin"]',
    'draft',
    0
  );

-- v9: slug unit, tarif per jam, rincian biaya booking
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'units' AND COLUMN_NAME = 'slug') = 0,
  'ALTER TABLE units ADD COLUMN slug VARCHAR(180) NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
UPDATE units
SET slug = TRIM(BOTH '-' FROM REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(unit_name), ' ', '-'), '&', 'dan'), '.', ''), '/', '-'), '(', ''), ')', ''), ',', ''), '--', '-'))
WHERE slug IS NULL OR slug = '';

UPDATE units
SET slug = CONCAT(slug, '-', LOWER(unit_id))
WHERE slug IN (
  SELECT slug FROM (
    SELECT slug FROM units GROUP BY slug HAVING COUNT(*) > 1
  ) duplicates
);

SET @q := IF((SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'units' AND INDEX_NAME = 'uq_units_slug') = 0,
  'ALTER TABLE units ADD UNIQUE KEY uq_units_slug (slug)', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'units' AND COLUMN_NAME = 'hourly_price') = 0,
  'ALTER TABLE units ADD COLUMN hourly_price INT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'duration_unit') = 0,
  'ALTER TABLE bookings ADD COLUMN duration_unit VARCHAR(10) NOT NULL DEFAULT ''day''', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'duration_value') = 0,
  'ALTER TABLE bookings ADD COLUMN duration_value INT NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'rental_fee') = 0,
  'ALTER TABLE bookings ADD COLUMN rental_fee INT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'delivery_fee') = 0,
  'ALTER TABLE bookings ADD COLUMN delivery_fee INT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'driver_fee') = 0,
  'ALTER TABLE bookings ADD COLUMN driver_fee INT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'deposit_fee') = 0,
  'ALTER TABLE bookings ADD COLUMN deposit_fee INT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
UPDATE bookings
SET duration_value = duration
WHERE duration_value = 0;

UPDATE bookings
SET duration_unit = 'day'
WHERE duration_unit IS NULL OR duration_unit = '';

-- v10: honor sopir
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'finance_payroll' AND COLUMN_NAME = 'driver_days') = 0,
  'ALTER TABLE finance_payroll ADD COLUMN driver_days INT NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'finance_payroll' AND COLUMN_NAME = 'driver_pay') = 0,
  'ALTER TABLE finance_payroll ADD COLUMN driver_pay INT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'finance_payroll' AND COLUMN_NAME = 'trip_ids') = 0,
  'ALTER TABLE finance_payroll ADD COLUMN trip_ids TEXT NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- v11: tutup kas dan tutup buku
CREATE TABLE IF NOT EXISTS finance_cash_counts (
  count_date DATE NOT NULL PRIMARY KEY,
  counted BIGINT NOT NULL,
  expected BIGINT NOT NULL,
  note VARCHAR(255) NOT NULL DEFAULT '',
  counted_by VARCHAR(50) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS finance_periods (
  period CHAR(7) NOT NULL PRIMARY KEY,
  closed_by VARCHAR(50) NOT NULL,
  closed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'finance_transactions' AND COLUMN_NAME = 'plate') = 0,
  'ALTER TABLE finance_transactions ADD COLUMN plate VARCHAR(20) NOT NULL DEFAULT ''''', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vehicles' AND COLUMN_NAME = 'engine_no') = 0,
  'ALTER TABLE vehicles ADD COLUMN engine_no VARCHAR(30) NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vehicles' AND COLUMN_NAME = 'color') = 0,
  'ALTER TABLE vehicles ADD COLUMN color VARCHAR(30) NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vehicles' AND COLUMN_NAME = 'year') = 0,
  'ALTER TABLE vehicles ADD COLUMN year SMALLINT NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vehicles' AND COLUMN_NAME = 'stnk_name') = 0,
  'ALTER TABLE vehicles ADD COLUMN stnk_name VARCHAR(100) NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vehicles' AND COLUMN_NAME = 'tax_due') = 0,
  'ALTER TABLE vehicles ADD COLUMN tax_due VARCHAR(10) NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vehicles' AND COLUMN_NAME = 'stnk_expiry') = 0,
  'ALTER TABLE vehicles ADD COLUMN stnk_expiry VARCHAR(10) NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vehicles' AND COLUMN_NAME = 'note') = 0,
  'ALTER TABLE vehicles ADD COLUMN note VARCHAR(255) NULL', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

CREATE TABLE IF NOT EXISTS finance_assets (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  plate VARCHAR(20) NOT NULL,
  source VARCHAR(10) NOT NULL,
  start_date DATE NOT NULL,
  cost INT UNSIGNED NOT NULL,
  residual INT UNSIGNED NOT NULL DEFAULT 0,
  months SMALLINT UNSIGNED NOT NULL,
  financed INT UNSIGNED NOT NULL DEFAULT 0,
  UNIQUE KEY uq_asset_plate (plate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- v12: deposit dipisah dari total booking lama
-- 1. Keluarkan deposit dari total booking yang sudah tersimpan.
UPDATE bookings SET estimated_price = estimated_price - deposit_fee
WHERE deposit_fee > 0 AND estimated_price = rental_fee + delivery_fee + driver_fee + deposit_fee;

-- 2. Isi total booking aktif yang tersimpan Rp 0 hanya karena tarif deposit belum diatur.
UPDATE bookings SET estimated_price = rental_fee + delivery_fee + driver_fee
WHERE estimated_price = 0 AND booking_status IN ('Pending', 'Confirmed') AND rental_fee > 0
  AND (service_addon = 'none' OR (service_addon = 'delivery' AND delivery_fee > 0) OR (service_addon = 'driver' AND driver_fee > 0));

-- 3. Periksa manual: booking yang totalnya mungkin masih memuat deposit (misalnya sudah diperpanjang). Hasil kosong berarti aman.
SELECT booking_id, booking_status, estimated_price, rental_fee, delivery_fee, driver_fee, deposit_fee FROM bookings
WHERE deposit_fee > 0 AND estimated_price > rental_fee + delivery_fee + driver_fee;

-- v14: tarif sewa per bulan dan per tahun
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'units' AND COLUMN_NAME = 'monthly_price') = 0,
  'ALTER TABLE units ADD COLUMN monthly_price INT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'units' AND COLUMN_NAME = 'yearly_price') = 0,
  'ALTER TABLE units ADD COLUMN yearly_price INT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- v15: jam operasional 24 jam setiap hari
UPDATE business_settings
SET data = REPLACE(data, '"hours":"Sen–Min: 08.00–22.00 WIB"', '"hours":"24 jam setiap hari"')
WHERE setting_id = 1 AND data LIKE '%"hours":"Sen–Min: 08.00–22.00 WIB"%';

-- v16: foto header & wisata halaman area, dokumentasi pelanggan per area
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'area_pages' AND COLUMN_NAME = 'hero_image') = 0,
  'ALTER TABLE area_pages ADD COLUMN hero_image VARCHAR(255) NOT NULL DEFAULT '''' AFTER highlights', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'area_pages' AND COLUMN_NAME = 'attractions') = 0,
  'ALTER TABLE area_pages ADD COLUMN attractions LONGTEXT NULL AFTER hero_image', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

CREATE TABLE IF NOT EXISTS testimonials (
  testimonial_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  location VARCHAR(150) NOT NULL DEFAULT '',
  handover_date VARCHAR(50) NOT NULL DEFAULT '',
  image_url VARCHAR(255) NOT NULL,
  area_id INT UNSIGNED NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_testimonials_area (area_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'testimonials' AND COLUMN_NAME = 'area_id') = 0,
  'ALTER TABLE testimonials ADD COLUMN area_id INT UNSIGNED NULL AFTER image_url', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
SET @q := IF((SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'testimonials' AND INDEX_NAME = 'idx_testimonials_area') = 0,
  'ALTER TABLE testimonials ADD INDEX idx_testimonials_area (area_id)', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- Pertahankan lima foto dokumentasi lama bila belum ada di tabel testimonials.
INSERT INTO testimonials (title, location, handover_date, image_url, sort_order)
SELECT 'Serah Terima SUV Putih', 'Singaparna, Tasikmalaya', '2 Januari 2026', '/images/testimonials/testimonial1.jpg', 1
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM testimonials WHERE image_url = '/images/testimonials/testimonial1.jpg');
INSERT INTO testimonials (title, location, handover_date, image_url, sort_order)
SELECT 'Serah Terima Daihatsu Luxio', 'Singaparna, Tasikmalaya', '2 Januari 2026', '/images/testimonials/testimonial2.jpg', 2
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM testimonials WHERE image_url = '/images/testimonials/testimonial2.jpg');
INSERT INTO testimonials (title, location, handover_date, image_url, sort_order)
SELECT 'Serah Terima Honda Brio', 'Singaparna, Tasikmalaya', '2 Januari 2026', '/images/testimonials/testimonial3.jpg', 3
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM testimonials WHERE image_url = '/images/testimonials/testimonial3.jpg');
INSERT INTO testimonials (title, location, handover_date, image_url, sort_order)
SELECT 'Serah Terima Unit Malam', 'Singaparna, Tasikmalaya', '25 November 2025', '/images/testimonials/testimonial4.jpg', 4
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM testimonials WHERE image_url = '/images/testimonials/testimonial4.jpg');
INSERT INTO testimonials (title, location, handover_date, image_url, sort_order)
SELECT 'Serah Terima Honda Brio', 'Singaparna, Tasikmalaya', '12 Desember 2025', '/images/testimonials/testimonial5.jpg', 5
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM testimonials WHERE image_url = '/images/testimonials/testimonial5.jpg');

-- v17: alamat KTP penyewa (kolom address tetap alamat tinggal)
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'address_ktp') = 0,
  'ALTER TABLE bookings ADD COLUMN address_ktp VARCHAR(255) NOT NULL DEFAULT ''''', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- Penanda bengkel per plat
SET @q := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vehicles' AND COLUMN_NAME = 'maintenance') = 0,
  'ALTER TABLE vehicles ADD COLUMN maintenance TINYINT(1) NOT NULL DEFAULT 0', 'DO 0');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;
