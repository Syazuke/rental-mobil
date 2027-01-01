-- Data awal untuk database BARU: kategori, unit, info usaha, dokumentasi, draft halaman area.
-- Dijalankan sekali oleh: npm run db:seed

INSERT IGNORE INTO categories (category_id, category_name, description) VALUES
  (1, 'MPV', ''),
  (2, 'SUV', ''),
  (3, 'Hatchback', ''),
  (4, 'Pickup & Niaga', ''),
  (5, 'Minibus & Elf', ''),
  (6, 'Motor', '');

INSERT IGNORE INTO units (unit_id, category_id, unit_name, description, price, transmission, fuel, seats, doors, ac, range_km, service_type, features, images, image_url, availability_status, active) VALUES
  ('UNT-001', 4, 'Daihatsu Granmax Pickup', 'Daihatsu Granmax Pickup tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 350000, 'Manual', 'Pertalite', 3, 2, 'Tidak', '± 450 km', 'Lepas Kunci', '["Power Steering","Sabuk Pengaman","Ban Cadangan","Bak Terbuka"]', '["/images/units/arshaka_daihatsu-granmax-pickup.webp"]', '/images/units/arshaka_daihatsu-granmax-pickup.webp', 'available', 1),
  ('UNT-002', 5, 'Daihatsu Granmax Minibus', 'Daihatsu Granmax Minibus tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 350000, 'Manual', 'Pertalite', 9, 5, 'Ya', '± 450 km', 'Lepas Kunci', '["AC","Audio USB","Pintu Geser","Power Steering","Sabuk Pengaman"]', '["/images/units/arshaka_daihatsu-granmax-minibus.webp"]', '/images/units/arshaka_daihatsu-granmax-minibus.webp', 'available', 1),
  ('UNT-003', 4, 'Daihatsu Granmax Blind Van', 'Daihatsu Granmax Blind Van tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 300000, 'Manual', 'Pertalite', 2, 5, 'Tidak', '± 450 km', 'Lepas Kunci', '["Power Steering","Sabuk Pengaman","Ban Cadangan","Kabin Kargo Tertutup","Pintu Geser"]', '["/images/units/arshaka_daihatsu-granmax-blind-van.webp"]', '/images/units/arshaka_daihatsu-granmax-blind-van.webp', 'available', 1),
  ('UNT-004', 2, 'Toyota Fortuner', 'Toyota Fortuner tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 1000000, 'Otomatis', 'Dexlite', 7, 5, 'Ya', '± 800 km', 'Lepas Kunci', '["AC Double Blower","7 Airbag","ABS & EBD","Kamera Mundur","Apple CarPlay & Android Auto"]', '["/images/units/arshaka_toyota-fortuner.webp"]', '/images/units/arshaka_toyota-fortuner.webp', 'rented', 1),
  ('UNT-005', 2, 'Mitsubishi Pajero Sport Dakar', 'Mitsubishi Pajero Sport Dakar tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 1200000, 'Otomatis', 'Dexlite', 7, 5, 'Ya', '± 750 km', 'Lepas Kunci', '["AC Dual Zone","7 Airbag","ABS & EBD","Cruise Control","Kamera 360°","Sunroof"]', '["/images/units/arshaka_mitsubishi-pajero-sport-dakar.webp"]', '/images/units/arshaka_mitsubishi-pajero-sport-dakar.webp', 'rented', 1),
  ('UNT-006', 5, 'Isuzu Elf Long Giga', 'Isuzu Elf Long Giga tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 1300000, 'Manual', 'Biosolar', 19, 3, 'Ya', '± 700 km', 'Dengan Supir', '["AC Double Blower","Audio Bluetooth","Charger USB","Bagasi Belakang","Kursi Reclining"]', '["/images/units/arshaka_isuzu-elf-long-giga.webp"]', '/images/units/arshaka_isuzu-elf-long-giga.webp', 'available', 1),
  ('UNT-007', 5, 'Isuzu Elf Long', 'Isuzu Elf Long tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 1200000, 'Manual', 'Biosolar', 19, 3, 'Ya', '± 700 km', 'Dengan Supir', '["AC Double Blower","Audio Bluetooth","Charger USB","Bagasi Belakang","Kursi Reclining"]', '["/images/units/arshaka_isuzu-elf-long.webp"]', '/images/units/arshaka_isuzu-elf-long.webp', 'available', 1),
  ('UNT-008', 5, 'Toyota Hiace Commuter', 'Toyota Hiace Commuter tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 1100000, 'Manual', 'Solar (Dexlite)', 15, 4, 'Ya', '± 700 km', 'Dengan Supir', '["AC Double Blower","Audio Bluetooth","Charger USB","Bagasi Belakang","Kursi Reclining"]', '["/images/units/arshaka_toyota-hiace-commuter.webp"]', '/images/units/arshaka_toyota-hiace-commuter.webp', 'available', 1),
  ('UNT-009', 1, 'Suzuki APV', 'Suzuki APV tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 350000, 'Manual', 'Pertalite', 8, 5, 'Ya', '± 450 km', 'Lepas Kunci', '["AC Double Blower","Audio Bluetooth","Pintu Geser","Power Steering","Sabuk Pengaman"]', '["/images/units/arshaka_suzuki-apv.webp"]', '/images/units/arshaka_suzuki-apv.webp', 'available', 1),
  ('UNT-010', 3, 'Honda Brio', 'Honda Brio tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 350000, 'Otomatis', 'Pertalite', 5, 5, 'Ya', '± 500 km', 'Lepas Kunci', '["Dual SRS Airbag","ABS","Audio Bluetooth","Sensor Parkir","Charger USB"]', '["/images/units/arshaka_honda-brio.webp"]', '/images/units/arshaka_honda-brio.webp', 'available', 1),
  ('UNT-011', 1, 'Daihatsu Grand Xenia', 'Daihatsu Grand Xenia tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 350000, 'Manual', 'Pertalite', 7, 5, 'Ya', '± 550 km', 'Lepas Kunci', '["AC Double Blower","Dual SRS Airbag","ABS","Audio Bluetooth","Sensor Parkir"]', '["/images/units/arshaka_daihatsu-grand-xenia.webp"]', '/images/units/arshaka_daihatsu-grand-xenia.webp', 'available', 1),
  ('UNT-012', 1, 'Toyota Avanza Facelift', 'Toyota Avanza Facelift tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 375000, 'Otomatis', 'Pertalite', 7, 5, 'Ya', '± 550 km', 'Lepas Kunci', '["AC Double Blower","Dual SRS Airbag","ABS","Audio Bluetooth","Sensor Parkir"]', '["/images/units/arshaka_toyota-avanza-facelift.webp"]', '/images/units/arshaka_toyota-avanza-facelift.webp', 'available', 1),
  ('UNT-013', 1, 'Toyota Calya', 'Toyota Calya tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 325000, 'Manual', 'Pertalite', 7, 5, 'Ya', '± 500 km', 'Lepas Kunci', '["AC Double Blower","Dual SRS Airbag","ABS","Audio Bluetooth","Sensor Parkir"]', '["/images/units/arshaka_toyota-calya.webp"]', '/images/units/arshaka_toyota-calya.webp', 'available', 1),
  ('UNT-014', 1, 'Honda Mobilio RS', 'Honda Mobilio RS tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 375000, 'Otomatis', 'Pertalite', 7, 5, 'Ya', '± 550 km', 'Lepas Kunci', '["AC Double Blower","Dual SRS Airbag","ABS","Audio Bluetooth","Sensor Parkir","Kamera Mundur"]', '["/images/units/arshaka_honda-mobilio-rs.webp"]', '/images/units/arshaka_honda-mobilio-rs.webp', 'available', 1),
  ('UNT-015', 1, 'Toyota All New Avanza', 'Toyota All New Avanza tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 425000, 'Otomatis', 'Pertamax 92', 7, 5, 'Ya', '± 550 km', 'Lepas Kunci', '["AC Double Blower","Dual SRS Airbag","ABS","Audio Bluetooth","Sensor Parkir","Kamera Mundur"]', '["/images/units/arshaka_toyota-all-new-avanza.webp"]', '/images/units/arshaka_toyota-all-new-avanza.webp', 'available', 1),
  ('UNT-016', 2, 'Honda BR-V', 'Honda BR-V tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 450000, 'Otomatis', 'Pertamax 92', 7, 5, 'Ya', '± 550 km', 'Lepas Kunci', '["AC Double Blower","Dual SRS Airbag","ABS","Audio Bluetooth","Sensor Parkir","Kamera Mundur"]', '["/images/units/arshaka_honda-br-v.webp"]', '/images/units/arshaka_honda-br-v.webp', 'available', 1),
  ('UNT-017', 1, 'Mitsubishi Xpander', 'Mitsubishi Xpander tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 500000, 'Otomatis', 'Pertamax 92', 7, 5, 'Ya', '± 600 km', 'Lepas Kunci', '["AC Double Blower","Dual SRS Airbag","ABS","Audio Bluetooth","Sensor Parkir","Kamera Mundur"]', '["/images/units/arshaka_mitsubishi-xpander.webp"]', '/images/units/arshaka_mitsubishi-xpander.webp', 'available', 1),
  ('UNT-018', 1, 'Toyota Innova Reborn', 'Toyota Innova Reborn tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 650000, 'Otomatis', 'Pertamax 92', 7, 5, 'Ya', '± 600 km', 'Lepas Kunci', '["AC Double Blower","7 Airbag","ABS & EBD","Audio Bluetooth","Kamera Mundur"]', '["/images/units/arshaka_toyota-innova-reborn.webp"]', '/images/units/arshaka_toyota-innova-reborn.webp', 'available', 1),
  ('UNT-019', 6, 'Honda Beat', 'Honda Beat tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 100000, 'Otomatis', 'Pertalite', 2, 0, 'Tidak', '± 230 km', 'Lepas Kunci', '["2 Helm","Jas Hujan","Bagasi Bawah Jok","Pengunci Rem CBS"]', '["/images/units/arshaka_honda-beat.webp"]', '/images/units/arshaka_honda-beat.webp', 'available', 1),
  ('UNT-020', 6, 'Honda Scoopy', 'Honda Scoopy tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 130000, 'Otomatis', 'Pertalite', 2, 0, 'Tidak', '± 230 km', 'Lepas Kunci', '["2 Helm","Jas Hujan","Bagasi Bawah Jok","Charger HP","Smart Key"]', '["/images/units/arshaka_honda-scoopy.webp"]', '/images/units/arshaka_honda-scoopy.webp', 'available', 1),
  ('UNT-021', 6, 'Yamaha NMAX', 'Yamaha NMAX tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.', 175000, 'Otomatis', 'Pertamax 92', 2, 0, 'Tidak', '± 280 km', 'Lepas Kunci', '["2 Helm","Jas Hujan","Bagasi Bawah Jok","Charger HP","ABS"]', '["/images/units/arshaka_yamaha-nmax.webp"]', '/images/units/arshaka_yamaha-nmax.webp', 'available', 1),
  ('UNT-022', 3, 'Daihatsu Ayla', 'Daihatsu Ayla tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_daihatsu-ayla.webp"]', '/images/units/arshaka_daihatsu-ayla.webp', 'available', 1),
  ('UNT-023', 1, 'Daihatsu Luxio', 'Daihatsu Luxio tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_daihatsu-luxio.webp"]', '/images/units/arshaka_daihatsu-luxio.webp', 'available', 1),
  ('UNT-024', 1, 'Daihatsu Sigra', 'Daihatsu Sigra tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_daihatsu-sigra.webp"]', '/images/units/arshaka_daihatsu-sigra.webp', 'available', 1),
  ('UNT-025', 2, 'Daihatsu Terios', 'Daihatsu Terios tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_daihatsu-terios.webp"]', '/images/units/arshaka_daihatsu-terios.webp', 'available', 1),
  ('UNT-026', 6, 'Honda ADV 160', 'Honda ADV 160 tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-adv-160.webp"]', '/images/units/arshaka_honda-adv-160.webp', 'available', 1),
  ('UNT-027', 6, 'Honda Beat Street', 'Honda Beat Street tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-beat-street.webp"]', '/images/units/arshaka_honda-beat-street.webp', 'available', 1),
  ('UNT-028', 6, 'Honda CRF150L', 'Honda CRF150L tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-crf150l.webp"]', '/images/units/arshaka_honda-crf150l.webp', 'available', 1),
  ('UNT-029', 3, 'Honda Genio', 'Honda Genio tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-genio.webp"]', '/images/units/arshaka_honda-genio.webp', 'available', 1),
  ('UNT-030', 3, 'Honda Jazz', 'Honda Jazz tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-jazz.webp"]', '/images/units/arshaka_honda-jazz.webp', 'available', 1),
  ('UNT-031', 6, 'Honda PCX 160', 'Honda PCX 160 tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-pcx-160.webp"]', '/images/units/arshaka_honda-pcx-160.webp', 'available', 1),
  ('UNT-032', 6, 'Honda Stylo 160', 'Honda Stylo 160 tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-stylo-160.webp"]', '/images/units/arshaka_honda-stylo-160.webp', 'available', 1),
  ('UNT-033', 6, 'Honda Vario 125', 'Honda Vario 125 tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-vario-125.webp"]', '/images/units/arshaka_honda-vario-125.webp', 'available', 1),
  ('UNT-034', 6, 'Honda Vario 160', 'Honda Vario 160 tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-vario-160.webp"]', '/images/units/arshaka_honda-vario-160.webp', 'available', 1),
  ('UNT-035', 1, 'Hyundai Stargazer', 'Hyundai Stargazer tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_hyundai-stargazer.webp"]', '/images/units/arshaka_hyundai-stargazer.webp', 'available', 1),
  ('UNT-036', 6, 'Kawasaki KLX 150', 'Kawasaki KLX 150 tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_kawasaki-klx-150.webp"]', '/images/units/arshaka_kawasaki-klx-150.webp', 'available', 1),
  ('UNT-037', 6, 'Kawasaki Ninja 250 SL', 'Kawasaki Ninja 250 SL tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_kawasaki-ninja-250-sl.webp"]', '/images/units/arshaka_kawasaki-ninja-250-sl.webp', 'available', 1),
  ('UNT-038', 4, 'Mitsubishi L300 Pickup', 'Mitsubishi L300 Pickup tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_mitsubishi-l300-pickup.webp"]', '/images/units/arshaka_mitsubishi-l300-pickup.webp', 'available', 1),
  ('UNT-039', 2, 'Mitsubishi Xpander Cross', 'Mitsubishi Xpander Cross tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_mitsubishi-xpander-cross.webp"]', '/images/units/arshaka_mitsubishi-xpander-cross.webp', 'available', 1),
  ('UNT-040', 1, 'Nissan Grand Livina', 'Nissan Grand Livina tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_nissan-grand-livina.webp"]', '/images/units/arshaka_nissan-grand-livina.webp', 'available', 1),
  ('UNT-041', 4, 'Suzuki Carry Pick Up', 'Suzuki Carry Pick Up tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_suzuki-carry-pick-up.webp"]', '/images/units/arshaka_suzuki-carry-pick-up.webp', 'available', 1),
  ('UNT-042', 1, 'Suzuki Ertiga', 'Suzuki Ertiga tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_suzuki-ertiga.webp"]', '/images/units/arshaka_suzuki-ertiga.webp', 'available', 1),
  ('UNT-043', 3, 'Toyota Agya', 'Toyota Agya tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_toyota-agya.webp"]', '/images/units/arshaka_toyota-agya.webp', 'available', 1),
  ('UNT-044', 1, 'Toyota Alphard', 'Toyota Alphard tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_toyota-alphard.webp"]', '/images/units/arshaka_toyota-alphard.webp', 'available', 1),
  ('UNT-045', 1, 'Toyota Grand New Innova Bensin', 'Toyota Grand New Innova Bensin tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_toyota-grand-new-innova-bensin.webp"]', '/images/units/arshaka_toyota-grand-new-innova-bensin.webp', 'available', 1),
  ('UNT-046', 5, 'Toyota HiAce Premio', 'Toyota HiAce Premio tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_toyota-hiace-premio.webp"]', '/images/units/arshaka_toyota-hiace-premio.webp', 'available', 1),
  ('UNT-047', 1, 'Toyota Innova Zenix', 'Toyota Innova Zenix tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_toyota-innova-zenix.webp"]', '/images/units/arshaka_toyota-innova-zenix.webp', 'available', 1),
  ('UNT-048', 2, 'Toyota Rush', 'Toyota Rush tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_toyota-rush.webp"]', '/images/units/arshaka_toyota-rush.webp', 'available', 1),
  ('UNT-049', 1, 'Toyota Sienta', 'Toyota Sienta tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_toyota-sienta.webp"]', '/images/units/arshaka_toyota-sienta.webp', 'available', 1),
  ('UNT-050', 1, 'Toyota Veloz', 'Toyota Veloz tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 0, 0, 'Ya', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_toyota-veloz.webp"]', '/images/units/arshaka_toyota-veloz.webp', 'available', 1),
  ('UNT-051', 6, 'Vespa Primavera 150', 'Vespa Primavera 150 tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_vespa-primavera-150.webp"]', '/images/units/arshaka_vespa-primavera-150.webp', 'available', 1),
  ('UNT-052', 6, 'Yamaha Aerox', 'Yamaha Aerox tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_yamaha-aerox.webp"]', '/images/units/arshaka_yamaha-aerox.webp', 'available', 1),
  ('UNT-053', 6, 'Yamaha Fazzio', 'Yamaha Fazzio tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_yamaha-fazzio.webp"]', '/images/units/arshaka_yamaha-fazzio.webp', 'available', 1),
  ('UNT-054', 6, 'Yamaha Grand Filano', 'Yamaha Grand Filano tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_yamaha-grand-filano.webp"]', '/images/units/arshaka_yamaha-grand-filano.webp', 'available', 1),
  ('UNT-055', 6, 'Yamaha Mio M3', 'Yamaha Mio M3 tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_yamaha-mio-m3.webp"]', '/images/units/arshaka_yamaha-mio-m3.webp', 'available', 1),
  ('UNT-056', 6, 'Yamaha X-Ride', 'Yamaha X-Ride tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_yamaha-x-ride.webp"]', '/images/units/arshaka_yamaha-x-ride.webp', 'available', 1),
  ('UNT-057', 6, 'Yamaha XMAX 250', 'Yamaha XMAX 250 tersedia untuk disewa. Harga dan ketersediaan dikonfirmasi admin.', 0, '', '', 2, 0, 'Tidak', '', 'Lepas Kunci', '[]', '["/images/units/arshaka_yamaha-xmax-250.webp"]', '/images/units/arshaka_yamaha-xmax-250.webp', 'available', 1);

INSERT IGNORE INTO business_settings (setting_id, data) VALUES (1, '{"business_name":"CV. ARSHAKA PUTRA PRATAMA FAMILY","tagline":"Nikmati pengalaman berkendara baru","subtitle":"Pilih mobil sesuai tujuan perjalanan, lalu atur jadwal dan lokasi yang nyaman untuk Anda.","phone":"+62 812-3456-7890","wa_number":"6281234567890","email":"halo@arshakarentcar.id","address":"Jl. Siliwangi No. 45, Tasikmalaya, Jawa Barat","hours":"24 jam setiap hari","service_area":"Tasikmalaya, Ciamis, Garut, Bandung & Bandara","description":"Temukan mobil terbaik untuk perjalanan sehari-hari, liburan keluarga, atau keperluan bisnis dengan harga transparan dan layanan cepat."}');

INSERT INTO testimonials (title, location, handover_date, image_url, sort_order) VALUES
('Serah Terima SUV Putih', 'Singaparna, Tasikmalaya', '2 Januari 2026', '/images/testimonials/testimonial1.jpg', 1),
('Serah Terima Daihatsu Luxio', 'Singaparna, Tasikmalaya', '2 Januari 2026', '/images/testimonials/testimonial2.jpg', 2),
('Serah Terima Honda Brio', 'Singaparna, Tasikmalaya', '2 Januari 2026', '/images/testimonials/testimonial3.jpg', 3),
('Serah Terima Unit Malam', 'Singaparna, Tasikmalaya', '25 November 2025', '/images/testimonials/testimonial4.jpg', 4),
('Serah Terima Honda Brio', 'Singaparna, Tasikmalaya', '12 Desember 2025', '/images/testimonials/testimonial5.jpg', 5);
UPDATE units
SET slug = TRIM(BOTH '-' FROM REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(unit_name), ' ', '-'), '&', 'dan'), '.', ''), '/', '-'), '(', ''), ')', ''), ',', ''), '--', '-'))
WHERE slug IS NULL OR slug = '';

-- Draft halaman area (belum terbit)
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

-- Jam operasional
UPDATE business_settings
SET data = REPLACE(data, '"hours":"Sen–Min: 08.00–22.00 WIB"', '"hours":"24 jam setiap hari"')
WHERE setting_id = 1 AND data LIKE '%"hours":"Sen–Min: 08.00–22.00 WIB"%';
