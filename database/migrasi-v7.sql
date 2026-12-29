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
