ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS role VARCHAR(10) NOT NULL DEFAULT 'admin';

INSERT INTO admin_users (username, password_hash, role) VALUES
  ('owner', 'scrypt$c31c19fe79c66697cc1ac220bd504e8e$adda7d71f80f0fd3163955bda24023269fc92b4c412b3e7220e2190a46d74567a57debaa9c5a60e6376ad1c88ef5f80f29f33efa0a7fd5d67ebf3db5d19573e9', 'owner'),
  ('admin', 'scrypt$cff4f3df6639531465a50cf2256fd96c$a172f5a9df52815a12c1ec44fa17ad9a474423b7257e6a494b0f726d6827c8c0f934fbb5b0f7c121eca7b4e7a0ed51075032f3b78a08d594313deb784c8f5bb4', 'admin')
ON DUPLICATE KEY UPDATE role = VALUES(role);
