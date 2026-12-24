CREATE TABLE IF NOT EXISTS public.categories (
  category_id BIGSERIAL PRIMARY KEY,
  category_name TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.units (
  unit_id TEXT PRIMARY KEY,
  category_id BIGINT NOT NULL REFERENCES public.categories(category_id) ON DELETE RESTRICT,
  unit_name TEXT NOT NULL,
  description TEXT DEFAULT '',
  transmission TEXT DEFAULT 'Otomatis',
  fuel TEXT DEFAULT 'Pertamax 92',
  doors INT DEFAULT 4,
  seats INT DEFAULT 5,
  ac TEXT DEFAULT 'Ya',
  range_km TEXT DEFAULT '550 km',
  service_type TEXT DEFAULT 'Lepas Kunci / Dengan Supir',
  features JSONB DEFAULT '[]'::jsonb,
  price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
  availability_status TEXT NOT NULL DEFAULT 'available'
    CHECK (availability_status IN ('available', 'rented', 'maintenance', 'inactive')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.unit_images (
  image_id BIGSERIAL PRIMARY KEY,
  unit_id TEXT NOT NULL REFERENCES public.units(unit_id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.customers (
  customer_id BIGSERIAL PRIMARY KEY,
  customer_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.bookings (
  booking_id TEXT PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES public.customers(customer_id) ON DELETE RESTRICT,
  unit_id TEXT NOT NULL REFERENCES public.units(unit_id) ON DELETE RESTRICT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  duration INT NOT NULL CHECK (duration >= 1),
  pickup_location TEXT DEFAULT '',
  return_location TEXT DEFAULT '',
  service_addon TEXT DEFAULT 'none',
  addon_fee NUMERIC(12, 2) DEFAULT 0,
  unit_price_snapshot NUMERIC(12, 2) NOT NULL,
  estimated_price NUMERIC(12, 2) NOT NULL CHECK (estimated_price >= 0),
  booking_status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (booking_status IN ('Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed')),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (end_date >= start_date)
);

CREATE TABLE IF NOT EXISTS public.booking_status_logs (
  log_id BIGSERIAL PRIMARY KEY,
  booking_id TEXT NOT NULL REFERENCES public.bookings(booking_id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT NOT NULL,
  note TEXT DEFAULT '',
  changed_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.business_settings (
  setting_id INT PRIMARY KEY DEFAULT 1,
  business_name TEXT NOT NULL DEFAULT 'cv.arshakarentcar',
  tagline TEXT DEFAULT 'Nikmati pengalaman berkendara baru',
  subtitle TEXT DEFAULT 'Pilih mobil sesuai tujuan perjalanan, lalu atur jadwal dan lokasi yang nyaman untuk Anda.',
  phone TEXT DEFAULT '+62 812-3456-7890',
  wa_number TEXT DEFAULT '6281234567890',
  email TEXT DEFAULT 'halo@arshakarentcar.id',
  address TEXT DEFAULT 'Jl. Siliwangi No. 45, Tasikmalaya, Jawa Barat',
  hours TEXT DEFAULT 'Sen-Min: 08.00-22.00 WIB',
  service_area TEXT DEFAULT 'Tasikmalaya, Ciamis, Garut, Bandung & Bandara',
  description TEXT DEFAULT 'Temukan mobil terbaik untuk perjalanan sehari-hari, liburan keluarga, atau keperluan bisnis.',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.has_booking_conflict(
  p_unit_id TEXT,
  p_start DATE,
  p_end DATE,
  p_exclude_booking_id TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.bookings b
    WHERE b.unit_id = p_unit_id
      AND b.booking_status = 'Confirmed'
      AND (p_exclude_booking_id IS NULL OR b.booking_id <> p_exclude_booking_id)
      AND p_start <= b.end_date
      AND p_end >= b.start_date
  );
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_units_updated ON public.units;
CREATE TRIGGER trg_units_updated BEFORE UPDATE ON public.units
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_updated ON public.bookings;
CREATE TRIGGER trg_bookings_updated BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.unit_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_status_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "public_read_units" ON public.units FOR SELECT USING (active = true OR auth.role() = 'authenticated');
CREATE POLICY "public_read_unit_images" ON public.unit_images FOR SELECT USING (true);
CREATE POLICY "public_read_business_settings" ON public.business_settings FOR SELECT USING (true);

CREATE POLICY "public_insert_customers" ON public.customers FOR INSERT WITH CHECK (true);
CREATE POLICY "public_insert_bookings" ON public.bookings FOR INSERT WITH CHECK (booking_status = 'Pending');

CREATE POLICY "admin_all_categories" ON public.categories FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_units" ON public.units FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_unit_images" ON public.unit_images FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_customers" ON public.customers FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_bookings" ON public.bookings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_logs" ON public.booking_status_logs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "admin_all_settings" ON public.business_settings FOR ALL USING (auth.role() = 'authenticated');

INSERT INTO public.business_settings (setting_id) VALUES (1) ON CONFLICT DO NOTHING;

INSERT INTO public.categories (category_id, category_name, description) VALUES
  (1, 'Sedan', 'Kenyamanan elegan untuk perjalanan dalam kota dan bisnis'),
  (2, 'SUV', 'Tangguh dan lapang untuk segala medan perjalanan'),
  (3, 'Mobil Sport', 'Performa tinggi untuk pengalaman berkendara istimewa'),
  (4, 'Minivan', 'Kapasitas besar ideal untuk rombongan dan keluarga'),
  (5, 'Hatchback', 'Kompak, irit bahan bakar, dan lincah di perkotaan')
ON CONFLICT (category_name) DO NOTHING;

SELECT setval('public.categories_category_id_seq', (SELECT COALESCE(MAX(category_id), 1) FROM public.categories));

INSERT INTO public.units (unit_id, category_id, unit_name, description, transmission, fuel, doors, seats, ac, range_km, service_type, features, price, availability_status, active) VALUES
  ('UNT-001', 1, 'Mercedes-Benz E300', 'Sedan eksekutif dengan kabin senyap dan fitur keselamatan modern.', 'Otomatis', 'Pertamax 92', 4, 5, 'Ya', '620 km', 'Lepas Kunci / Dengan Supir', '["ABS & EBD","6 Airbag","Cruise Control","AC Dual Zone","Apple CarPlay","Kamera 360°"]', 950000, 'available', true),
  ('UNT-002', 3, 'Toyota GR Coupe', 'Mobil sport responsif dengan desain aerodinamis dan handling presisi.', 'Manual', 'Pertamax Turbo', 2, 4, 'Ya', '480 km', 'Lepas Kunci', '["Sport Mode","ABS","Airbag","Bucket Seat","Bluetooth Audio","Keyless Entry"]', 1200000, 'available', true),
  ('UNT-003', 1, 'Mercedes-Benz C200', 'Sedan premium kompak yang nyaman dikendarai sendiri maupun dengan pengemudi.', 'Otomatis', 'Pertamax 92', 4, 5, 'Ya', '600 km', 'Lepas Kunci / Dengan Supir', '["ABS","Airbag","Cruise Control","Sunroof","Sensor Parkir","AC Digital"]', 850000, 'rented', true),
  ('UNT-004', 2, 'Porsche Cayenne SUV', 'SUV mewah dengan kabin lega untuk perjalanan luar kota atau wisata keluarga.', 'Otomatis', 'Pertamax Turbo', 5, 5, 'Ya', '700 km', 'Dengan Supir', '["Panoramic Roof","AWD","ABS","Airbag","Adaptive Cruise","AC Triple Zone"]', 1750000, 'available', true),
  ('UNT-005', 5, 'Toyota Corolla Hatchback', 'Pilihan favorit untuk mobilitas harian yang irit dan praktis di perkotaan.', 'Otomatis', 'Pertalite / Pertamax', 5, 5, 'Ya', '560 km', 'Lepas Kunci / Dengan Supir', '["ABS","Dual Airbag","Kamera Mundur","AC Digital","USB-C Fast Charge","Eco Mode"]', 420000, 'available', true),
  ('UNT-006', 4, 'Toyota Alphard Executive', 'Minivan VIP berkapasitas 7 penumpang dengan captain seat dan pintu elektrik.', 'Otomatis', 'Pertamax 92', 5, 7, 'Ya', '650 km', 'Dengan Supir', '["Captain Seat","Power Sliding Door","Roof Monitor","Airbag","ABS","AC Rear Independent"]', 1650000, 'available', true)
ON CONFLICT (unit_id) DO NOTHING;

INSERT INTO public.unit_images (unit_id, image_url, is_primary) VALUES
  ('UNT-001', '/images/mercedes-sedan.jpg', true),
  ('UNT-002', '/images/sport-coupe.jpg', true),
  ('UNT-003', '/images/mercedes-sedan.jpg', true),
  ('UNT-004', '/images/porsche-suv.jpg', true),
  ('UNT-005', '/images/toyota-hatchback.jpg', true),
  ('UNT-006', '/images/luxury-mpv.jpg', true);
