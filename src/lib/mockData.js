export const INITIAL_BUSINESS = {
  business_name: "cv.arshakarentcar",
  tagline: "Sewa Mobil di Tasikmalaya, Harga Jelas dari Awal",
  subtitle:
    "Cek tarif langsung, hitung estimasi otomatis, dan booking cepat via WhatsApp tanpa menunggu lama.",
  phone: "+62 812-3456-7890",
  wa_number: "6281234567890",
  email: "halo@arshakarentcar.id",
  address: "Jl. Siliwangi No. 45, Tasikmalaya, Jawa Barat",
  hours: "Sen–Min: 08.00–22.00 WIB",
  service_area: "Tasikmalaya, Ciamis, Garut, Bandung & Bandara",
  description:
    "Temukan mobil terbaik untuk perjalanan sehari-hari, liburan keluarga, atau keperluan bisnis dengan harga transparan dan layanan cepat.",
};

export const INITIAL_CATEGORIES = [
  { category_id: 1, category_name: "MPV", description: "" },
  { category_id: 2, category_name: "SUV", description: "" },
  { category_id: 3, category_name: "Hatchback", description: "" },
  { category_id: 4, category_name: "Pickup & Niaga", description: "" },
  { category_id: 5, category_name: "Minibus & Elf", description: "" },
  { category_id: 6, category_name: "Motor", description: "" },
];

const unit = (no, unit_name, category_id, images) => ({
  unit_id: `UNT-${String(no).padStart(3, "0")}`,
  unit_name,
  category_id,
  images,
  image_url: images[0],
  description: `${unit_name} tersedia untuk disewa. Harga dan spesifikasi bersifat perkiraan; konfirmasikan ke admin.`,
  price: 0,
  transmission: "",
  fuel: "",
  seats: "",
  doors: "",
  ac: "",
  range_km: "",
  service_type: "",
  features: [],
  availability_status: "available",
  active: true,
});

const SPECS = {
  "UNT-001": {
    transmission: "Manual",
    fuel: "Pertalite",
    doors: 2,
    ac: "Tidak",
    range_km: "± 450 km",
    features: [
      "Power Steering",
      "Sabuk Pengaman",
      "Ban Cadangan",
      "Bak Terbuka",
    ],
  },
  "UNT-002": {
    transmission: "Manual",
    fuel: "Pertalite",
    doors: 5,
    ac: "Ya",
    range_km: "± 450 km",
    features: [
      "AC",
      "Audio USB",
      "Pintu Geser",
      "Power Steering",
      "Sabuk Pengaman",
    ],
  },
  "UNT-003": {
    transmission: "Manual",
    fuel: "Pertalite",
    doors: 5,
    ac: "Tidak",
    range_km: "± 450 km",
    features: [
      "Power Steering",
      "Sabuk Pengaman",
      "Ban Cadangan",
      "Kabin Kargo Tertutup",
      "Pintu Geser",
    ],
  },
  "UNT-004": {
    transmission: "Otomatis",
    fuel: "Dexlite",
    doors: 5,
    ac: "Ya",
    range_km: "± 800 km",
    features: [
      "AC Double Blower",
      "7 Airbag",
      "ABS & EBD",
      "Kamera Mundur",
      "Apple CarPlay & Android Auto",
    ],
  },
  "UNT-005": {
    transmission: "Otomatis",
    fuel: "Dexlite",
    doors: 5,
    ac: "Ya",
    range_km: "± 750 km",
    features: [
      "AC Dual Zone",
      "7 Airbag",
      "ABS & EBD",
      "Cruise Control",
      "Kamera 360°",
      "Sunroof",
    ],
  },
  "UNT-006": {
    transmission: "Manual",
    fuel: "Biosolar",
    doors: 3,
    ac: "Ya",
    range_km: "± 700 km",
    features: [
      "AC Double Blower",
      "Audio Bluetooth",
      "Charger USB",
      "Bagasi Belakang",
      "Kursi Reclining",
    ],
  },
  "UNT-007": {
    transmission: "Manual",
    fuel: "Biosolar",
    doors: 3,
    ac: "Ya",
    range_km: "± 700 km",
    features: [
      "AC Double Blower",
      "Audio Bluetooth",
      "Charger USB",
      "Bagasi Belakang",
      "Kursi Reclining",
    ],
  },
  "UNT-008": {
    transmission: "Manual",
    fuel: "Solar (Dexlite)",
    doors: 4,
    ac: "Ya",
    range_km: "± 700 km",
    features: [
      "AC Double Blower",
      "Audio Bluetooth",
      "Charger USB",
      "Bagasi Belakang",
      "Kursi Reclining",
    ],
  },
  "UNT-009": {
    transmission: "Manual",
    fuel: "Pertalite",
    doors: 5,
    ac: "Ya",
    range_km: "± 450 km",
    features: [
      "AC Double Blower",
      "Audio Bluetooth",
      "Pintu Geser",
      "Power Steering",
      "Sabuk Pengaman",
    ],
  },
  "UNT-010": {
    transmission: "Otomatis",
    fuel: "Pertalite",
    doors: 5,
    ac: "Ya",
    range_km: "± 500 km",
    features: [
      "Dual SRS Airbag",
      "ABS",
      "Audio Bluetooth",
      "Sensor Parkir",
      "Charger USB",
    ],
  },
  "UNT-011": {
    transmission: "Manual",
    fuel: "Pertalite",
    doors: 5,
    ac: "Ya",
    range_km: "± 550 km",
    features: [
      "AC Double Blower",
      "Dual SRS Airbag",
      "ABS",
      "Audio Bluetooth",
      "Sensor Parkir",
    ],
  },
  "UNT-012": {
    transmission: "Otomatis",
    fuel: "Pertalite",
    doors: 5,
    ac: "Ya",
    range_km: "± 550 km",
    features: [
      "AC Double Blower",
      "Dual SRS Airbag",
      "ABS",
      "Audio Bluetooth",
      "Sensor Parkir",
    ],
  },
  "UNT-013": {
    transmission: "Manual",
    fuel: "Pertalite",
    doors: 5,
    ac: "Ya",
    range_km: "± 500 km",
    features: [
      "AC Double Blower",
      "Dual SRS Airbag",
      "ABS",
      "Audio Bluetooth",
      "Sensor Parkir",
    ],
  },
  "UNT-014": {
    transmission: "Otomatis",
    fuel: "Pertalite",
    doors: 5,
    ac: "Ya",
    range_km: "± 550 km",
    features: [
      "AC Double Blower",
      "Dual SRS Airbag",
      "ABS",
      "Audio Bluetooth",
      "Sensor Parkir",
      "Kamera Mundur",
    ],
  },
  "UNT-015": {
    transmission: "Otomatis",
    fuel: "Pertamax 92",
    doors: 5,
    ac: "Ya",
    range_km: "± 550 km",
    features: [
      "AC Double Blower",
      "Dual SRS Airbag",
      "ABS",
      "Audio Bluetooth",
      "Sensor Parkir",
      "Kamera Mundur",
    ],
  },
  "UNT-016": {
    transmission: "Otomatis",
    fuel: "Pertamax 92",
    doors: 5,
    ac: "Ya",
    range_km: "± 550 km",
    features: [
      "AC Double Blower",
      "Dual SRS Airbag",
      "ABS",
      "Audio Bluetooth",
      "Sensor Parkir",
      "Kamera Mundur",
    ],
  },
  "UNT-017": {
    transmission: "Otomatis",
    fuel: "Pertamax 92",
    doors: 5,
    ac: "Ya",
    range_km: "± 600 km",
    features: [
      "AC Double Blower",
      "Dual SRS Airbag",
      "ABS",
      "Audio Bluetooth",
      "Sensor Parkir",
      "Kamera Mundur",
    ],
  },
  "UNT-018": {
    transmission: "Otomatis",
    fuel: "Pertamax 92",
    doors: 5,
    ac: "Ya",
    range_km: "± 600 km",
    features: [
      "AC Double Blower",
      "7 Airbag",
      "ABS & EBD",
      "Audio Bluetooth",
      "Kamera Mundur",
    ],
  },
  "UNT-019": {
    transmission: "Otomatis",
    fuel: "Pertalite",
    doors: 0,
    ac: "Tidak",
    range_km: "± 230 km",
    features: ["2 Helm", "Jas Hujan", "Bagasi Bawah Jok", "Pengunci Rem CBS"],
  },
  "UNT-020": {
    transmission: "Otomatis",
    fuel: "Pertalite",
    doors: 0,
    ac: "Tidak",
    range_km: "± 230 km",
    features: [
      "2 Helm",
      "Jas Hujan",
      "Bagasi Bawah Jok",
      "Charger HP",
      "Smart Key",
    ],
  },
  "UNT-021": {
    transmission: "Otomatis",
    fuel: "Pertamax 92",
    doors: 0,
    ac: "Tidak",
    range_km: "± 280 km",
    features: ["2 Helm", "Jas Hujan", "Bagasi Bawah Jok", "Charger HP", "ABS"],
  },
};

const BASE_UNITS = [
  {
    ...unit(1, "Daihatsu Granmax Pickup", 4, [
      "/images/units/mobil_daihatsu_granmax-pickup_u01-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 350000,
    seats: 3,
  },
  {
    ...unit(2, "Daihatsu Granmax Minibus", 5, [
      "/images/units/mobil_daihatsu_granmax-minibus_u02-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 350000,
    seats: 9,
  },
  {
    ...unit(3, "Daihatsu Granmax Blind Van", 4, [
      "/images/units/mobil_daihatsu_granmax-blindvan_u03-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 300000,
    seats: 2,
  },
  {
    ...unit(4, "Toyota Fortuner", 2, [
      "/images/units/mobil_toyota_fortuner_u04-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 1000000,
    seats: 7,
    availability_status: "rented",
  },
  {
    ...unit(5, "Mitsubishi Pajero Sport Dakar", 2, [
      "/images/units/mobil_mitsubishi_pajero-sport-dakar_u05-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 1200000,
    seats: 7,
    availability_status: "rented",
  },
  {
    ...unit(6, "Isuzu Elf Long Giga", 5, [
      "/images/units/mobil_isuzu_elf-long-giga_u06-v01.webp",
    ]),
    service_type: "Dengan Supir",
    price: 1300000,
    seats: 19,
  },
  {
    ...unit(7, "Isuzu Elf Long", 5, [
      "/images/units/mobil_isuzu_elf-long_u07-v01.webp",
    ]),
    service_type: "Dengan Supir",
    price: 1200000,
    seats: 19,
  },
  {
    ...unit(8, "Toyota Hiace Commuter", 5, [
      "/images/units/mobil_toyota_hiace-commuter_u08-v01.webp",
    ]),
    service_type: "Dengan Supir",
    price: 1100000,
    seats: 15,
  },
  {
    ...unit(9, "Suzuki APV", 1, [
      "/images/units/mobil_suzuki_apv_u09-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 350000,
    seats: 8,
  },
  {
    ...unit(10, "Honda Brio", 3, [
      "/images/units/mobil_honda_brio_u10-v01.webp",
      "/images/units/mobil_honda_brio_u10-v03.webp",
      "/images/units/mobil_honda_brio_u10-v04.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 350000,
    seats: 5,
  },
  {
    ...unit(11, "Daihatsu Grand Xenia", 1, [
      "/images/units/mobil_daihatsu_grand-xenia_u11-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 350000,
    seats: 7,
  },
  {
    ...unit(12, "Toyota Avanza Facelift", 1, [
      "/images/units/mobil_toyota_avanza-facelift_u12-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 375000,
    seats: 7,
  },
  {
    ...unit(13, "Toyota Calya", 1, [
      "/images/units/mobil_toyota_calya_u13-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 325000,
    seats: 7,
  },
  {
    ...unit(14, "Honda Mobilio RS", 1, [
      "/images/units/mobil_honda_mobilio-rs_u14-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 375000,
    seats: 7,
  },
  {
    ...unit(15, "Toyota All New Avanza", 1, [
      "/images/units/mobil_toyota_all-new-avanza_u15-v01.webp",
      "/images/units/mobil_toyota_all-new-avanza_u15-v02.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 425000,
    seats: 7,
  },
  {
    ...unit(16, "Honda BR-V", 2, [
      "/images/units/mobil_honda_br-v_u16-v01.webp",
      "/images/units/mobil_honda_br-v_u16-v02.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 450000,
    seats: 7,
  },
  {
    ...unit(17, "Mitsubishi Xpander", 1, [
      "/images/units/mobil_mitsubishi_xpander_u17-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 500000,
    seats: 7,
  },
  {
    ...unit(18, "Toyota Innova Reborn", 1, [
      "/images/units/mobil_toyota_innova-reborn_u18-v01.webp",
    ]),
    service_type: "Lepas Kunci",
    price: 650000,
    seats: 7,
  },
  {
    ...unit(19, "Honda Beat", 6, [
      "/images/units/motor_honda_beat_u19-v01.png",
    ]),
    price: 100000,
    seats: 2,
    service_type: "Lepas Kunci",
  },
  {
    ...unit(20, "Honda Scoopy", 6, [
      "/images/units/motor_honda_scoopy_u20-v01.png",
    ]),
    price: 130000,
    seats: 2,
    service_type: "Lepas Kunci",
  },
  {
    ...unit(21, "Yamaha NMAX", 6, [
      "/images/units/motor_yamaha_nmax_u21-v01.png",
    ]),
    price: 175000,
    seats: 2,
    service_type: "Lepas Kunci",
  },
];

export const INITIAL_UNITS = BASE_UNITS.map((u) => ({
  ...u,
  ...SPECS[u.unit_id],
}));

export const INITIAL_BOOKINGS = [
  {
    booking_id: "BK-2026-006",
    customer_name: "Dewi Kartika",
    phone_number: "081234567890",
    unit_id: "UNT-005",
    start_date: "2026-12-21",
    end_date: "2026-12-22",
    duration: 1,
    pickup_location: "Kantor cv.arshakarentcar Tasikmalaya",
    return_location: "Kantor cv.arshakarentcar Tasikmalaya",
    service_addon: "none",
    addon_fee: 0,
    unit_price_snapshot: 1200000,
    estimated_price: 1200000,
    booking_status: "Confirmed",
    notes: "Sewa 1 hari untuk keperluan dokumentasi.",
    history: [
      {
        status: "Pending",
        time: "2026-12-19 10:15",
        note: "Booking dikirim pelanggan",
      },
      {
        status: "Confirmed",
        time: "2026-12-19 11:02",
        note: "Dikonfirmasi oleh Admin",
      },
    ],
  },
  {
    booking_id: "BK-2026-001",
    customer_name: "Budi Santoso",
    phone_number: "081298765432",
    unit_id: "UNT-004",
    start_date: "2026-12-22",
    end_date: "2026-12-25",
    duration: 3,
    pickup_location: "Kantor cv.arshakarentcar Tasikmalaya",
    return_location: "Kantor cv.arshakarentcar Tasikmalaya",
    service_addon: "driver",
    addon_fee: 450000,
    unit_price_snapshot: 1000000,
    estimated_price: 3450000,
    booking_status: "Confirmed",
    notes: "Perjalanan dinas luar kota ke Bandung.",
    history: [
      {
        status: "Pending",
        time: "2026-12-20 09:15",
        note: "Booking dikirim pelanggan",
      },
      {
        status: "Confirmed",
        time: "2026-12-20 10:02",
        note: "Dikonfirmasi oleh Admin",
      },
    ],
  },
  {
    booking_id: "BK-2026-002",
    customer_name: "Siti Rahmawati",
    phone_number: "085712345678",
    unit_id: "UNT-009",
    start_date: "2026-12-26",
    end_date: "2026-12-28",
    duration: 2,
    pickup_location: "Stasiun Tasikmalaya",
    return_location: "Stasiun Tasikmalaya",
    service_addon: "delivery",
    addon_fee: 75000,
    unit_price_snapshot: 350000,
    estimated_price: 775000,
    booking_status: "Pending",
    notes: "Mohon antar pukul 08.00 pagi.",
    history: [
      {
        status: "Pending",
        time: "2026-12-22 14:20",
        note: "Booking dikirim pelanggan",
      },
    ],
  },
  {
    booking_id: "BK-2026-003",
    customer_name: "Hendra Wijaya",
    phone_number: "082133445566",
    unit_id: "UNT-006",
    start_date: "2026-12-27",
    end_date: "2026-12-29",
    duration: 2,
    pickup_location: "Hotel Santika Tasikmalaya",
    return_location: "Bandara Kertajati",
    service_addon: "driver",
    addon_fee: 300000,
    unit_price_snapshot: 1300000,
    estimated_price: 2900000,
    booking_status: "Pending",
    notes: "Jemput keluarga dari hotel.",
    history: [
      {
        status: "Pending",
        time: "2026-12-22 18:45",
        note: "Booking dikirim pelanggan",
      },
    ],
  },
  {
    booking_id: "BK-2026-004",
    customer_name: "Rina Lestari",
    phone_number: "081377889900",
    unit_id: "UNT-018",
    start_date: "2026-12-10",
    end_date: "2026-12-12",
    duration: 2,
    pickup_location: "Kantor cv.arshakarentcar",
    return_location: "Kantor cv.arshakarentcar",
    service_addon: "none",
    addon_fee: 0,
    unit_price_snapshot: 650000,
    estimated_price: 1300000,
    booking_status: "Completed",
    notes: "Acara pernikahan saudara.",
    vehicle_repaired: true,
    history: [
      {
        status: "Pending",
        time: "2026-12-08 11:10",
        note: "Booking dikirim pelanggan",
      },
      {
        status: "Confirmed",
        time: "2026-12-08 11:30",
        note: "Unit siap digunakan",
      },
      {
        status: "Completed",
        time: "2026-12-12 17:00",
        note: "Unit dikembalikan lengkap",
      },
    ],
  },
  {
    booking_id: "BK-2026-005",
    customer_name: "Andi Pratama",
    phone_number: "087811223344",
    unit_id: "UNT-016",
    start_date: "2026-12-15",
    end_date: "2026-12-16",
    duration: 1,
    pickup_location: "Kantor cv.arshakarentcar",
    return_location: "Kantor cv.arshakarentcar",
    service_addon: "none",
    addon_fee: 0,
    unit_price_snapshot: 450000,
    estimated_price: 450000,
    booking_status: "Cancelled",
    notes: "Jadwal meeting diundur.",
    history: [
      {
        status: "Pending",
        time: "2026-12-13 16:00",
        note: "Booking dikirim pelanggan",
      },
      {
        status: "Cancelled",
        time: "2026-12-14 09:00",
        note: "Dibatalkan atas permintaan pelanggan",
      },
    ],
  },
];

export const TESTIMONIALS = [
  {
    name: "Emanuel Boyle",
    role: "Klien Bisnis",
    quote:
      "Proses pemesanan sangat mudah, unit bersih wangi, dan estimasi harga transparan sejak awal.",
  },
  {
    name: "Rani Kusuma",
    role: "Liburan Keluarga",
    quote:
      "Pesan Alphard untuk keluarga lewat web lalu lanjut WhatsApp. Respon admin cepat dan sopan.",
  },
  {
    name: "Dimas Nugroho",
    role: "Perjalanan Dinas",
    quote:
      "Pilihan mobil lengkap dari hatchback irit sampai sedan eksekutif. Sangat membantu!",
  },
];

export const FAQS = [
  {
    q: "Bagaimana cara menyewa mobil?",
    a: "Pilih unit yang Anda inginkan di halaman Katalog, klik Lihat Detail, isi formulir pemesanan dengan tanggal sewa, lalu kirim dan lanjutkan konfirmasi ke WhatsApp admin.",
  },
  {
    q: "Apakah estimasi harga di website sudah final?",
    a: "Belum. Estimasi harga dihitung otomatis berdasarkan harga harian, durasi, dan opsi layanan tambahan. Tagihan final akan dikonfirmasi oleh admin melalui WhatsApp.",
  },
  {
    q: "Apa saja syarat menyewa mobil lepas kunci?",
    a: "Penyewa wajib memiliki KTP dan SIM A aktif, serta bersedia melakukan verifikasi identitas sebelum serah terima unit.",
  },
  {
    q: "Apakah tersedia layanan antar-jemput unit?",
    a: "Ya, kami menyediakan pengantaran ke stasiun, hotel, rumah, maupun bandara dengan biaya tambahan Rp 75.000 per pengantaran.",
  },
  {
    q: "Bagaimana jika saya ingin membatalkan atau mengubah jadwal?",
    a: "Hubungi admin melalui WhatsApp minimal 24 jam sebelum tanggal sewa agar jadwal dapat diubah atau dibatalkan tanpa kendala.",
  },
];

export const ARTICLES = [
  {
    title: "Cara Memilih Mobil yang Tepat untuk Liburan",
    date: "12 Desember 2026",
    tag: "Tips",
    img: "/images/porsche-suv.jpg",
  },
  {
    title: "Lepas Kunci atau Dengan Supir? Ini Perbandingannya",
    date: "08 Desember 2026",
    tag: "Panduan",
    img: "/images/mercedes-sedan.jpg",
  },
  {
    title: "Persiapan Penting Sebelum Road Trip Keluarga",
    date: "03 Desember 2026",
    tag: "Berita",
    img: "/images/luxury-mpv.jpg",
  },
];
