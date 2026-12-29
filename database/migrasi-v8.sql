-- Honor jalan sopir. Jalankan sekali.
ALTER TABLE finance_payroll ADD driver_days INT NOT NULL DEFAULT 0, ADD driver_pay INT UNSIGNED NOT NULL DEFAULT 0, ADD trip_ids TEXT NULL;
