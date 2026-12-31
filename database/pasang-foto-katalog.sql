-- Foto katalog baru dan 17 unit tambahan. Aman dijalankan berulang.
-- Harga, harga per jam, spesifikasi, dan status aktif unit lama tidak diubah.
-- Unit tambahan masuk nonaktif: isi harga dan spesifikasi di dashboard, lalu aktifkan.
SET NAMES utf8mb4;
START TRANSACTION;

UPDATE units SET image_url = '/images/units/arshaka_daihatsu-granmax-pickup.webp', images = '["/images/units/arshaka_daihatsu-granmax-pickup.webp"]' WHERE unit_name = 'Daihatsu Granmax Pickup';
UPDATE units SET image_url = '/images/units/arshaka_daihatsu-granmax-minibus.webp', images = '["/images/units/arshaka_daihatsu-granmax-minibus.webp"]' WHERE unit_name = 'Daihatsu Granmax Minibus';
UPDATE units SET image_url = '/images/units/arshaka_daihatsu-granmax-blind-van.webp', images = '["/images/units/arshaka_daihatsu-granmax-blind-van.webp"]' WHERE unit_name = 'Daihatsu Granmax Blind Van';
UPDATE units SET image_url = '/images/units/arshaka_daihatsu-grand-xenia.webp', images = '["/images/units/arshaka_daihatsu-grand-xenia.webp"]' WHERE unit_name = 'Daihatsu Grand Xenia';
UPDATE units SET image_url = '/images/units/arshaka_toyota-fortuner.webp', images = '["/images/units/arshaka_toyota-fortuner.webp"]' WHERE unit_name = 'Toyota Fortuner';
UPDATE units SET image_url = '/images/units/arshaka_toyota-hiace-commuter.webp', images = '["/images/units/arshaka_toyota-hiace-commuter.webp"]' WHERE unit_name = 'Toyota Hiace Commuter';
UPDATE units SET image_url = '/images/units/arshaka_toyota-avanza-facelift.webp', images = '["/images/units/arshaka_toyota-avanza-facelift.webp"]' WHERE unit_name = 'Toyota Avanza Facelift';
UPDATE units SET image_url = '/images/units/arshaka_toyota-calya.webp', images = '["/images/units/arshaka_toyota-calya.webp"]' WHERE unit_name = 'Toyota Calya';
UPDATE units SET image_url = '/images/units/arshaka_toyota-all-new-avanza.webp', images = '["/images/units/arshaka_toyota-all-new-avanza.webp"]' WHERE unit_name = 'Toyota All New Avanza';
UPDATE units SET image_url = '/images/units/arshaka_toyota-innova-reborn.webp', images = '["/images/units/arshaka_toyota-innova-reborn.webp"]' WHERE unit_name = 'Toyota Innova Reborn';
UPDATE units SET image_url = '/images/units/arshaka_honda-brio.webp', images = '["/images/units/arshaka_honda-brio.webp"]' WHERE unit_name = 'Honda Brio';
UPDATE units SET image_url = '/images/units/arshaka_honda-mobilio-rs.webp', images = '["/images/units/arshaka_honda-mobilio-rs.webp"]' WHERE unit_name = 'Honda Mobilio RS';
UPDATE units SET image_url = '/images/units/arshaka_honda-br-v.webp', images = '["/images/units/arshaka_honda-br-v.webp"]' WHERE unit_name = 'Honda BR-V';
UPDATE units SET image_url = '/images/units/arshaka_honda-beat.webp', images = '["/images/units/arshaka_honda-beat.webp"]' WHERE unit_name = 'Honda Beat';
UPDATE units SET image_url = '/images/units/arshaka_honda-scoopy.webp', images = '["/images/units/arshaka_honda-scoopy.webp"]' WHERE unit_name = 'Honda Scoopy';
UPDATE units SET image_url = '/images/units/arshaka_mitsubishi-pajero-sport-dakar.webp', images = '["/images/units/arshaka_mitsubishi-pajero-sport-dakar.webp"]' WHERE unit_name = 'Mitsubishi Pajero Sport Dakar';
UPDATE units SET image_url = '/images/units/arshaka_mitsubishi-xpander.webp', images = '["/images/units/arshaka_mitsubishi-xpander.webp"]' WHERE unit_name = 'Mitsubishi Xpander';
UPDATE units SET image_url = '/images/units/mobil_isuzu_elf-long-giga_u06-v01.webp', images = '["/images/units/mobil_isuzu_elf-long-giga_u06-v01.webp"]' WHERE unit_name = 'Isuzu Elf Long Giga';
UPDATE units SET image_url = '/images/units/mobil_isuzu_elf-long_u07-v01.webp', images = '["/images/units/mobil_isuzu_elf-long_u07-v01.webp"]' WHERE unit_name = 'Isuzu Elf Long';
UPDATE units SET image_url = '/images/units/arshaka_suzuki-apv.webp', images = '["/images/units/arshaka_suzuki-apv.webp"]' WHERE unit_name = 'Suzuki APV';
UPDATE units SET image_url = '/images/units/arshaka_yamaha-nmax.webp', images = '["/images/units/arshaka_yamaha-nmax.webp"]' WHERE unit_name = 'Yamaha NMAX';
UPDATE units SET image_url = '/images/units/arshaka_toyota-innova-zenix.webp', images = '["/images/units/arshaka_toyota-innova-zenix.webp"]' WHERE unit_name = 'Toyota Innova Zenix';
UPDATE units SET image_url = '/images/units/arshaka_toyota-hiace-premio.webp', images = '["/images/units/arshaka_toyota-hiace-premio.webp"]' WHERE unit_name = 'Toyota HiAce Premio';
UPDATE units SET image_url = '/images/units/arshaka_toyota-alphard.webp', images = '["/images/units/arshaka_toyota-alphard.webp"]' WHERE unit_name = 'Toyota Alphard';
UPDATE units SET image_url = '/images/units/arshaka_toyota-agya.webp', images = '["/images/units/arshaka_toyota-agya.webp"]' WHERE unit_name = 'Toyota Agya';
UPDATE units SET image_url = '/images/units/arshaka_toyota-rush.webp', images = '["/images/units/arshaka_toyota-rush.webp"]' WHERE unit_name = 'Toyota Rush';
UPDATE units SET image_url = '/images/units/arshaka_toyota-veloz.webp', images = '["/images/units/arshaka_toyota-veloz.webp"]' WHERE unit_name = 'Toyota Veloz';
UPDATE units SET image_url = '/images/units/arshaka_daihatsu-ayla.webp', images = '["/images/units/arshaka_daihatsu-ayla.webp"]' WHERE unit_name = 'Daihatsu Ayla';
UPDATE units SET image_url = '/images/units/arshaka_daihatsu-sigra.webp', images = '["/images/units/arshaka_daihatsu-sigra.webp"]' WHERE unit_name = 'Daihatsu Sigra';
UPDATE units SET image_url = '/images/units/arshaka_daihatsu-terios.webp', images = '["/images/units/arshaka_daihatsu-terios.webp"]' WHERE unit_name = 'Daihatsu Terios';
UPDATE units SET image_url = '/images/units/arshaka_daihatsu-luxio.webp', images = '["/images/units/arshaka_daihatsu-luxio.webp"]' WHERE unit_name = 'Daihatsu Luxio';
UPDATE units SET image_url = '/images/units/arshaka_suzuki-ertiga.webp', images = '["/images/units/arshaka_suzuki-ertiga.webp"]' WHERE unit_name = 'Suzuki Ertiga';
UPDATE units SET image_url = '/images/units/arshaka_suzuki-carry-pick-up.webp', images = '["/images/units/arshaka_suzuki-carry-pick-up.webp"]' WHERE unit_name = 'Suzuki Carry Pick Up';
UPDATE units SET image_url = '/images/units/arshaka_honda-vario-160.webp', images = '["/images/units/arshaka_honda-vario-160.webp"]' WHERE unit_name = 'Honda Vario 160';
UPDATE units SET image_url = '/images/units/arshaka_honda-pcx-160.webp', images = '["/images/units/arshaka_honda-pcx-160.webp"]' WHERE unit_name = 'Honda PCX 160';
UPDATE units SET image_url = '/images/units/arshaka_honda-genio.webp', images = '["/images/units/arshaka_honda-genio.webp"]' WHERE unit_name = 'Honda Genio';
UPDATE units SET image_url = '/images/units/arshaka_honda-vario-125.webp', images = '["/images/units/arshaka_honda-vario-125.webp"]' WHERE unit_name = 'Honda Vario 125';
UPDATE units SET image_url = '/images/units/arshaka_yamaha-mio-m3.webp', images = '["/images/units/arshaka_yamaha-mio-m3.webp"]' WHERE unit_name = 'Yamaha Mio M3';
UPDATE units SET image_url = '/images/units/arshaka_yamaha-fazzio.webp', images = '["/images/units/arshaka_yamaha-fazzio.webp"]' WHERE unit_name = 'Yamaha Fazzio';
UPDATE units SET image_url = '/images/units/arshaka_yamaha-aerox.webp', images = '["/images/units/arshaka_yamaha-aerox.webp"]' WHERE unit_name = 'Yamaha Aerox';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-101', 1, 'Toyota Sienta', 'toyota-sienta', 'Toyota Sienta. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Ya', 'Lepas Kunci', '[]', '["/images/units/arshaka_toyota-sienta.webp"]', '/images/units/arshaka_toyota-sienta.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Toyota Sienta' OR slug = 'toyota-sienta');
UPDATE units SET image_url = '/images/units/arshaka_toyota-sienta.webp', images = '["/images/units/arshaka_toyota-sienta.webp"]' WHERE unit_name = 'Toyota Sienta';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-102', 1, 'Toyota Grand New Innova Bensin', 'toyota-grand-new-innova-bensin', 'Toyota Grand New Innova Bensin. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Ya', 'Lepas Kunci', '[]', '["/images/units/arshaka_toyota-grand-new-innova-bensin.webp"]', '/images/units/arshaka_toyota-grand-new-innova-bensin.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Toyota Grand New Innova Bensin' OR slug = 'toyota-grand-new-innova-bensin');
UPDATE units SET image_url = '/images/units/arshaka_toyota-grand-new-innova-bensin.webp', images = '["/images/units/arshaka_toyota-grand-new-innova-bensin.webp"]' WHERE unit_name = 'Toyota Grand New Innova Bensin';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-103', 1, 'Hyundai Stargazer', 'hyundai-stargazer', 'Hyundai Stargazer. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Ya', 'Lepas Kunci', '[]', '["/images/units/arshaka_hyundai-stargazer.webp"]', '/images/units/arshaka_hyundai-stargazer.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Hyundai Stargazer' OR slug = 'hyundai-stargazer');
UPDATE units SET image_url = '/images/units/arshaka_hyundai-stargazer.webp', images = '["/images/units/arshaka_hyundai-stargazer.webp"]' WHERE unit_name = 'Hyundai Stargazer';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-104', 1, 'Nissan Grand Livina', 'nissan-grand-livina', 'Nissan Grand Livina. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Ya', 'Lepas Kunci', '[]', '["/images/units/arshaka_nissan-grand-livina.webp"]', '/images/units/arshaka_nissan-grand-livina.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Nissan Grand Livina' OR slug = 'nissan-grand-livina');
UPDATE units SET image_url = '/images/units/arshaka_nissan-grand-livina.webp', images = '["/images/units/arshaka_nissan-grand-livina.webp"]' WHERE unit_name = 'Nissan Grand Livina';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-105', 2, 'Mitsubishi Xpander Cross', 'mitsubishi-xpander-cross', 'Mitsubishi Xpander Cross. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Ya', 'Lepas Kunci', '[]', '["/images/units/arshaka_mitsubishi-xpander-cross.webp"]', '/images/units/arshaka_mitsubishi-xpander-cross.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Mitsubishi Xpander Cross' OR slug = 'mitsubishi-xpander-cross');
UPDATE units SET image_url = '/images/units/arshaka_mitsubishi-xpander-cross.webp', images = '["/images/units/arshaka_mitsubishi-xpander-cross.webp"]' WHERE unit_name = 'Mitsubishi Xpander Cross';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-106', 3, 'Honda Jazz', 'honda-jazz', 'Honda Jazz. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Ya', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-jazz.webp"]', '/images/units/arshaka_honda-jazz.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Honda Jazz' OR slug = 'honda-jazz');
UPDATE units SET image_url = '/images/units/arshaka_honda-jazz.webp', images = '["/images/units/arshaka_honda-jazz.webp"]' WHERE unit_name = 'Honda Jazz';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-107', 4, 'Mitsubishi L300 Pickup', 'mitsubishi-l300-pickup', 'Mitsubishi L300 Pickup. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Ya', 'Lepas Kunci', '[]', '["/images/units/arshaka_mitsubishi-l300-pickup.webp"]', '/images/units/arshaka_mitsubishi-l300-pickup.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Mitsubishi L300 Pickup' OR slug = 'mitsubishi-l300-pickup');
UPDATE units SET image_url = '/images/units/arshaka_mitsubishi-l300-pickup.webp', images = '["/images/units/arshaka_mitsubishi-l300-pickup.webp"]' WHERE unit_name = 'Mitsubishi L300 Pickup';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-108', 6, 'Honda BeAT Street', 'honda-beat-street', 'Honda BeAT Street. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Tidak', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-beat-street.webp"]', '/images/units/arshaka_honda-beat-street.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Honda BeAT Street' OR slug = 'honda-beat-street');
UPDATE units SET image_url = '/images/units/arshaka_honda-beat-street.webp', images = '["/images/units/arshaka_honda-beat-street.webp"]' WHERE unit_name = 'Honda BeAT Street';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-109', 6, 'Honda Stylo 160', 'honda-stylo-160', 'Honda Stylo 160. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Tidak', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-stylo-160.webp"]', '/images/units/arshaka_honda-stylo-160.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Honda Stylo 160' OR slug = 'honda-stylo-160');
UPDATE units SET image_url = '/images/units/arshaka_honda-stylo-160.webp', images = '["/images/units/arshaka_honda-stylo-160.webp"]' WHERE unit_name = 'Honda Stylo 160';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-110', 6, 'Honda ADV 160', 'honda-adv-160', 'Honda ADV 160. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Tidak', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-adv-160.webp"]', '/images/units/arshaka_honda-adv-160.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Honda ADV 160' OR slug = 'honda-adv-160');
UPDATE units SET image_url = '/images/units/arshaka_honda-adv-160.webp', images = '["/images/units/arshaka_honda-adv-160.webp"]' WHERE unit_name = 'Honda ADV 160';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-111', 6, 'Yamaha XMAX 250', 'yamaha-xmax-250', 'Yamaha XMAX 250. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Tidak', 'Lepas Kunci', '[]', '["/images/units/arshaka_yamaha-xmax-250.webp"]', '/images/units/arshaka_yamaha-xmax-250.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Yamaha XMAX 250' OR slug = 'yamaha-xmax-250');
UPDATE units SET image_url = '/images/units/arshaka_yamaha-xmax-250.webp', images = '["/images/units/arshaka_yamaha-xmax-250.webp"]' WHERE unit_name = 'Yamaha XMAX 250';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-112', 6, 'Yamaha Grand Filano', 'yamaha-grand-filano', 'Yamaha Grand Filano. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Tidak', 'Lepas Kunci', '[]', '["/images/units/arshaka_yamaha-grand-filano.webp"]', '/images/units/arshaka_yamaha-grand-filano.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Yamaha Grand Filano' OR slug = 'yamaha-grand-filano');
UPDATE units SET image_url = '/images/units/arshaka_yamaha-grand-filano.webp', images = '["/images/units/arshaka_yamaha-grand-filano.webp"]' WHERE unit_name = 'Yamaha Grand Filano';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-113', 6, 'Yamaha X-Ride', 'yamaha-x-ride', 'Yamaha X-Ride. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Tidak', 'Lepas Kunci', '[]', '["/images/units/arshaka_yamaha-x-ride.webp"]', '/images/units/arshaka_yamaha-x-ride.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Yamaha X-Ride' OR slug = 'yamaha-x-ride');
UPDATE units SET image_url = '/images/units/arshaka_yamaha-x-ride.webp', images = '["/images/units/arshaka_yamaha-x-ride.webp"]' WHERE unit_name = 'Yamaha X-Ride';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-114', 6, 'Vespa Primavera 150', 'vespa-primavera-150', 'Vespa Primavera 150. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Tidak', 'Lepas Kunci', '[]', '["/images/units/arshaka_vespa-primavera-150.webp"]', '/images/units/arshaka_vespa-primavera-150.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Vespa Primavera 150' OR slug = 'vespa-primavera-150');
UPDATE units SET image_url = '/images/units/arshaka_vespa-primavera-150.webp', images = '["/images/units/arshaka_vespa-primavera-150.webp"]' WHERE unit_name = 'Vespa Primavera 150';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-115', 6, 'Honda CRF150L', 'honda-crf150l', 'Honda CRF150L. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Tidak', 'Lepas Kunci', '[]', '["/images/units/arshaka_honda-crf150l.webp"]', '/images/units/arshaka_honda-crf150l.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Honda CRF150L' OR slug = 'honda-crf150l');
UPDATE units SET image_url = '/images/units/arshaka_honda-crf150l.webp', images = '["/images/units/arshaka_honda-crf150l.webp"]' WHERE unit_name = 'Honda CRF150L';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-116', 6, 'Kawasaki KLX 150', 'kawasaki-klx-150', 'Kawasaki KLX 150. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Tidak', 'Lepas Kunci', '[]', '["/images/units/arshaka_kawasaki-klx-150.webp"]', '/images/units/arshaka_kawasaki-klx-150.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Kawasaki KLX 150' OR slug = 'kawasaki-klx-150');
UPDATE units SET image_url = '/images/units/arshaka_kawasaki-klx-150.webp', images = '["/images/units/arshaka_kawasaki-klx-150.webp"]' WHERE unit_name = 'Kawasaki KLX 150';
INSERT INTO units (unit_id, category_id, unit_name, slug, description, price, ac, service_type, features, images, image_url, active)
  SELECT 'KAT-117', 6, 'Kawasaki Ninja 250 SL', 'kawasaki-ninja-250-sl', 'Kawasaki Ninja 250 SL. Konfirmasikan harga dan ketersediaan ke admin.', 0, 'Tidak', 'Lepas Kunci', '[]', '["/images/units/arshaka_kawasaki-ninja-250-sl.webp"]', '/images/units/arshaka_kawasaki-ninja-250-sl.webp', 0 FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM units WHERE unit_name = 'Kawasaki Ninja 250 SL' OR slug = 'kawasaki-ninja-250-sl');
UPDATE units SET image_url = '/images/units/arshaka_kawasaki-ninja-250-sl.webp', images = '["/images/units/arshaka_kawasaki-ninja-250-sl.webp"]' WHERE unit_name = 'Kawasaki Ninja 250 SL';

COMMIT;
