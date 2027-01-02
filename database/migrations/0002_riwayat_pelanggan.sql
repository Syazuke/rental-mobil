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
