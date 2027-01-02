-- Hapus halaman area dan kaitannya dengan dokumentasi pelanggan.
DROP TABLE IF EXISTS `area_pages`;

SET @drop_area_index := (
  SELECT IF(
    COUNT(*) > 0,
    'ALTER TABLE `testimonials` DROP INDEX `idx_testimonials_area`',
    'SELECT 1'
  )
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'testimonials'
    AND INDEX_NAME = 'idx_testimonials_area'
);
PREPARE stmt FROM @drop_area_index;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @drop_area_column := (
  SELECT IF(
    COUNT(*) > 0,
    'ALTER TABLE `testimonials` DROP COLUMN `area_id`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'testimonials'
    AND COLUMN_NAME = 'area_id'
);
PREPARE stmt FROM @drop_area_column;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
