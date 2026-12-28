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
