ALTER TABLE bookings
  ADD COLUMN start_time CHAR(5) NOT NULL DEFAULT '08:00' AFTER duration,
  ADD COLUMN end_time CHAR(5) NOT NULL DEFAULT '08:00' AFTER start_time,
  ADD COLUMN package_hours INT NOT NULL DEFAULT 24 AFTER end_time,
  ADD COLUMN nik VARCHAR(16) NOT NULL DEFAULT '' AFTER package_hours,
  ADD COLUMN address VARCHAR(255) NOT NULL DEFAULT '' AFTER nik,
  ADD COLUMN plate_number VARCHAR(15) NOT NULL DEFAULT '' AFTER address,
  ADD COLUMN driver_name VARCHAR(100) NOT NULL DEFAULT '' AFTER plate_number,
  ADD COLUMN payment_status VARCHAR(12) NOT NULL DEFAULT 'Belum Bayar' AFTER driver_name,
  ADD COLUMN picked_up_at DATETIME NULL AFTER payment_status,
  ADD COLUMN invoice_rev INT NOT NULL DEFAULT 0 AFTER picked_up_at;

ALTER TABLE units
  ADD COLUMN slug VARCHAR(180) NULL AFTER unit_name;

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

ALTER TABLE units
  ADD UNIQUE KEY uq_units_slug (slug);

ALTER TABLE units
  ADD COLUMN hourly_price INT UNSIGNED NOT NULL DEFAULT 0 AFTER price;

ALTER TABLE bookings
  ADD COLUMN duration_unit VARCHAR(10) NOT NULL DEFAULT 'day' AFTER duration,
  ADD COLUMN duration_value INT NOT NULL DEFAULT 0 AFTER duration_unit,
  ADD COLUMN rental_fee INT UNSIGNED NOT NULL DEFAULT 0 AFTER addon_fee,
  ADD COLUMN delivery_fee INT UNSIGNED NOT NULL DEFAULT 0 AFTER rental_fee,
  ADD COLUMN driver_fee INT UNSIGNED NOT NULL DEFAULT 0 AFTER delivery_fee,
  ADD COLUMN deposit_fee INT UNSIGNED NOT NULL DEFAULT 0 AFTER driver_fee;

UPDATE bookings
SET duration_value = duration
WHERE duration_value = 0;

UPDATE bookings
SET duration_unit = 'day'
WHERE duration_unit IS NULL OR duration_unit = '';
