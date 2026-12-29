-- Tutup kas harian dan tutup buku bulanan. Aman diimpor ulang.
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
