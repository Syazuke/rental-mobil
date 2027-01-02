-- Skema lengkap (17 tabel). Hanya struktur, tanpa data.
-- Dijalankan oleh scripts/migrate.mjs. File migrasi yang sudah dijalankan jangan diedit:
-- perubahan berikutnya dibuat sebagai 0002_nama.sql, 0003_nama.sql, dan seterusnya.

CREATE TABLE IF NOT EXISTS `categories` (
  `category_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) NOT NULL,
  `description` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `category_name` (`category_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `units` (
  `unit_id` varchar(20) NOT NULL,
  `category_id` int(10) unsigned NOT NULL,
  `unit_name` varchar(150) NOT NULL,
  `slug` varchar(180) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `price` int(10) unsigned NOT NULL DEFAULT 0,
  `hourly_price` int(10) unsigned NOT NULL DEFAULT 0,
  `monthly_price` int(10) unsigned NOT NULL DEFAULT 0,
  `yearly_price` int(10) unsigned NOT NULL DEFAULT 0,
  `transmission` varchar(30) NOT NULL DEFAULT '',
  `fuel` varchar(50) NOT NULL DEFAULT '',
  `seats` int(11) NOT NULL DEFAULT 0,
  `doors` int(11) NOT NULL DEFAULT 0,
  `ac` varchar(10) NOT NULL DEFAULT '',
  `range_km` varchar(30) NOT NULL DEFAULT '',
  `service_type` varchar(60) NOT NULL DEFAULT '',
  `features` longtext DEFAULT NULL,
  `images` longtext DEFAULT NULL,
  `image_url` varchar(255) NOT NULL DEFAULT '',
  `availability_status` varchar(20) NOT NULL DEFAULT 'available',
  `active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`unit_id`),
  UNIQUE KEY `uq_units_slug` (`slug`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `units_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `vehicles` (
  `plate` varchar(15) NOT NULL,
  `chassis` varchar(30) DEFAULT NULL,
  `unit_id` varchar(20) NOT NULL,
  `ownership` varchar(10) NOT NULL DEFAULT 'Milik',
  `engine_no` varchar(30) DEFAULT NULL,
  `color` varchar(30) DEFAULT NULL,
  `year` smallint(6) DEFAULT NULL,
  `stnk_name` varchar(100) DEFAULT NULL,
  `tax_due` varchar(10) DEFAULT NULL,
  `stnk_expiry` varchar(10) DEFAULT NULL,
  `note` varchar(255) DEFAULT NULL,
  `maintenance` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`plate`),
  UNIQUE KEY `chassis` (`chassis`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `bookings` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `booking_id` varchar(30) DEFAULT NULL,
  `customer_name` varchar(100) NOT NULL,
  `phone_number` varchar(20) NOT NULL,
  `unit_id` varchar(20) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `duration` int(11) NOT NULL,
  `duration_unit` varchar(10) NOT NULL DEFAULT 'day',
  `duration_value` int(11) NOT NULL DEFAULT 0,
  `start_time` char(5) NOT NULL DEFAULT '08:00',
  `end_time` char(5) NOT NULL DEFAULT '08:00',
  `package_hours` int(11) NOT NULL DEFAULT 24,
  `nik` varchar(16) NOT NULL DEFAULT '',
  `address` varchar(255) NOT NULL DEFAULT '',
  `address_ktp` varchar(255) NOT NULL DEFAULT '',
  `plate_number` varchar(15) NOT NULL DEFAULT '',
  `driver_name` varchar(100) NOT NULL DEFAULT '',
  `payment_status` varchar(12) NOT NULL DEFAULT 'Belum Bayar',
  `picked_up_at` datetime DEFAULT NULL,
  `invoice_rev` int(11) NOT NULL DEFAULT 0,
  `pickup_location` varchar(255) NOT NULL DEFAULT '',
  `return_location` varchar(255) NOT NULL DEFAULT '',
  `service_package` varchar(50) NOT NULL DEFAULT '',
  `service_addon` varchar(20) NOT NULL DEFAULT 'none',
  `addon_fee` int(10) unsigned NOT NULL DEFAULT 0,
  `rental_fee` int(10) unsigned NOT NULL DEFAULT 0,
  `delivery_fee` int(10) unsigned NOT NULL DEFAULT 0,
  `driver_fee` int(10) unsigned NOT NULL DEFAULT 0,
  `deposit_fee` int(10) unsigned NOT NULL DEFAULT 0,
  `unit_price_snapshot` int(10) unsigned NOT NULL DEFAULT 0,
  `estimated_price` int(10) unsigned NOT NULL DEFAULT 0,
  `booking_status` varchar(20) NOT NULL DEFAULT 'Pending',
  `vehicle_repaired` tinyint(1) NOT NULL DEFAULT 0,
  `notes` text DEFAULT NULL,
  `history` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `source` varchar(20) NOT NULL DEFAULT '',
  `source_detail` varchar(100) NOT NULL DEFAULT '',
  `returned_at` datetime DEFAULT NULL,
  `damage_note` varchar(500) NOT NULL DEFAULT '',
  `partner_name` varchar(100) NOT NULL DEFAULT '',
  `partner_direction` varchar(12) NOT NULL DEFAULT '',
  `partner_cut` int(10) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_id` (`booking_id`),
  KEY `unit_id` (`unit_id`,`booking_status`,`start_date`,`end_date`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`unit_id`) REFERENCES `units` (`unit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `business_settings` (
  `setting_id` tinyint(3) unsigned NOT NULL,
  `data` longtext NOT NULL,
  PRIMARY KEY (`setting_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `finance_transactions` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `trx_date` date NOT NULL,
  `category` varchar(40) NOT NULL,
  `booking_id` varchar(30) DEFAULT NULL,
  `description` varchar(255) NOT NULL DEFAULT '',
  `method` varchar(10) NOT NULL,
  `amount` int(10) unsigned NOT NULL,
  `cancel_reason` varchar(255) DEFAULT NULL,
  `created_by` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `cancelled_by` varchar(50) DEFAULT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  `plate` varchar(20) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `trx_date` (`trx_date`),
  KEY `booking_id` (`booking_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `finance_booking_extras` (
  `booking_id` varchar(30) NOT NULL,
  `extra` int(10) unsigned NOT NULL DEFAULT 0,
  `partner_cost` int(10) unsigned NOT NULL DEFAULT 0,
  `note` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`booking_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `finance_payroll` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `period` char(7) NOT NULL,
  `name` varchar(100) NOT NULL,
  `salary` int(10) unsigned NOT NULL DEFAULT 0,
  `allowance` int(10) unsigned NOT NULL DEFAULT 0,
  `bonus` int(10) unsigned NOT NULL DEFAULT 0,
  `deduction` int(10) unsigned NOT NULL DEFAULT 0,
  `trx_id` int(10) unsigned DEFAULT NULL,
  `driver_days` int(11) NOT NULL DEFAULT 0,
  `driver_pay` int(10) unsigned NOT NULL DEFAULT 0,
  `trip_ids` text DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `finance_assets` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `plate` varchar(20) NOT NULL,
  `source` varchar(10) NOT NULL,
  `start_date` date NOT NULL,
  `cost` int(10) unsigned NOT NULL,
  `residual` int(10) unsigned NOT NULL DEFAULT 0,
  `months` smallint(5) unsigned NOT NULL,
  `financed` int(10) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_asset_plate` (`plate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `finance_cash_counts` (
  `count_date` date NOT NULL,
  `counted` bigint(20) NOT NULL,
  `expected` bigint(20) NOT NULL,
  `note` varchar(255) NOT NULL DEFAULT '',
  `counted_by` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`count_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `finance_periods` (
  `period` char(7) NOT NULL,
  `closed_by` varchar(50) NOT NULL,
  `closed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`period`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `audit_log` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `username` varchar(50) NOT NULL,
  `action` varchar(30) NOT NULL,
  `ref` varchar(40) NOT NULL,
  `before_data` longtext DEFAULT NULL,
  `after_data` longtext DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admin_users` (
  `user_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(10) NOT NULL DEFAULT 'admin',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admin_sessions` (
  `token_hash` char(64) NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  `expires_at` datetime NOT NULL,
  PRIMARY KEY (`token_hash`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `admin_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `admin_users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `login_attempts` (
  `attempt_key` char(64) NOT NULL,
  `attempts` int(11) NOT NULL,
  `window_start` datetime NOT NULL,
  PRIMARY KEY (`attempt_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `area_pages` (
  `area_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(180) NOT NULL,
  `title` varchar(150) NOT NULL,
  `meta_title` varchar(90) NOT NULL DEFAULT '',
  `meta_description` varchar(180) NOT NULL DEFAULT '',
  `area_name` varchar(100) NOT NULL DEFAULT '',
  `service_label` varchar(80) NOT NULL DEFAULT '',
  `unit_group` varchar(10) NOT NULL DEFAULT 'all',
  `intro` text DEFAULT NULL,
  `unique_info` text DEFAULT NULL,
  `highlights` longtext DEFAULT NULL,
  `hero_image` varchar(255) NOT NULL DEFAULT '',
  `attractions` longtext DEFAULT NULL,
  `status` varchar(12) NOT NULL DEFAULT 'draft',
  `client_confirmed` tinyint(1) NOT NULL DEFAULT 0,
  `client_confirmation_source` varchar(255) NOT NULL DEFAULT '',
  `client_confirmed_at` datetime DEFAULT NULL,
  `confirmed_content_hash` char(64) DEFAULT NULL,
  `published_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`area_id`),
  UNIQUE KEY `uq_area_pages_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `testimonials` (
  `testimonial_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(120) NOT NULL,
  `location` varchar(150) NOT NULL DEFAULT '',
  `handover_date` varchar(50) NOT NULL DEFAULT '',
  `image_url` varchar(255) NOT NULL,
  `area_id` int(10) unsigned DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`testimonial_id`),
  KEY `idx_testimonials_area` (`area_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Catatan pelanggan bermasalah dan blacklist. Tidak pernah dihapus, hanya dicabut.
CREATE TABLE IF NOT EXISTS `customer_flags` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nik` char(16) NOT NULL,
  `name` varchar(100) NOT NULL,
  `phone_number` varchar(20) NOT NULL DEFAULT '',
  `level` varchar(12) NOT NULL,
  `reason` varchar(500) NOT NULL,
  `created_by` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `resolved_at` datetime DEFAULT NULL,
  `resolved_by` varchar(50) NOT NULL DEFAULT '',
  `resolved_note` varchar(500) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `idx_flags_nik` (`nik`),
  KEY `idx_flags_phone` (`phone_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
