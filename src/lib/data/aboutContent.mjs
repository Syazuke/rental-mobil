export const ABOUT_CONTENT = {
  hero: {
    titleLead: "Mitra perjalanan Anda",
    titleAccent: "di Tasikmalaya",
    description:
      "{businessName} menyediakan sewa mobil dan motor untuk perjalanan pribadi, keluarga, rombongan, hingga kebutuhan usaha. Pilih unit sesuai kebutuhan, atur jadwal, dan konfirmasi langsung via WhatsApp.",
    summaryHeading: "Sekilas perusahaan",
    businessField: "Sewa mobil & motor",
  },
  story: {
    label: "Tentang Kami",
    title: "Tumbuh bersama kepercayaan pelanggan",
    intro:
      "{businessName} adalah penyedia jasa sewa mobil dan motor yang melayani perjalanan pribadi, keluarga, rombongan, dan kebutuhan usaha di {serviceArea}.",
    paragraphs: [
      "Kepercayaan pelanggan menjadi dasar kami untuk terus berkembang. Setiap unit disiapkan agar nyaman dipakai, dengan informasi tarif yang jelas sejak awal dan proses pemesanan yang mudah.",
      "Kami menyediakan beragam merek dan tipe kendaraan, mulai dari mobil harian, MPV keluarga, SUV, kendaraan niaga, minibus, hingga motor. Pilihan layanan mencakup lepas kunci, sewa dengan sopir, paket tour, acara keluarga, ziarah, pernikahan, serta antar-jemput bandara dan stasiun.",
      "Lewat katalog online dan konfirmasi WhatsApp, pelanggan dapat memilih unit, mengatur jadwal, dan menghitung estimasi biaya sebelum menghubungi admin. Kami ingin setiap proses sewa terasa sederhana, transparan, dan dapat diandalkan.",
    ],
    image: "/images/luxury-mpv.jpg",
    imageAlt: "Unit MPV hitam siap untuk perjalanan keluarga dan bisnis",
    badgeLabel: "Jam operasional",
    badgeValue: "{hours}",
    location: "{address}",
  },
  servicesHeading: "Layanan yang tersedia",
  quote: {
    text: "Terima kasih kepada seluruh pelanggan setia kami. Kepercayaan Anda menjadi alasan kami terus melangkah dan menghadirkan layanan sewa kendaraan yang nyaman, jujur, dan dapat diandalkan.",
  },
  visionMission: {
    label: "Visi & Misi",
    title: "Arah yang kami pegang dalam setiap layanan",
    intro:
      "Dua hal ini menjadi rambu kami dalam melayani setiap pelanggan, dari perjalanan singkat hingga kebutuhan rombongan.",
    items: [
      {
        kind: "Visi",
        text: "Menjadi pilihan utama sewa kendaraan di Tasikmalaya dan sekitarnya yang mengutamakan kenyamanan, kejujuran, dan pelayanan terbaik bagi setiap pelanggan.",
      },
      {
        kind: "Misi",
        text: "Menjadi perusahaan rental yang handal dan terpercaya dengan armada terawat, harga transparan, dan layanan yang responsif.",
      },
    ],
  },
  timeline: {
    label: "Sejarah Perusahaan",
    title: "Tonggak perjalanan kami",
    intro:
      "Perjalanan kami dibangun bertahap dari kepercayaan pelanggan dan komitmen untuk terus melayani dengan lebih baik.",
    items: [
      {
        year: "01",
        title: "Awal perjalanan",
        text: "{businessName} hadir untuk mempermudah perjalanan pelanggan di Tasikmalaya dengan layanan sewa kendaraan yang sederhana dan transparan.",
        tags: ["Tasikmalaya"],
      },
      {
        year: "02",
        title: "Pilihan armada bertambah",
        text: "Dari mobil harian untuk keluarga hingga kendaraan niaga dan rombongan, pilihan unit terus disesuaikan dengan kebutuhan pelanggan.",
        tags: ["MPV", "SUV", "Niaga"],
      },
      {
        year: "03",
        title: "Layanan makin lengkap",
        text: "Layanan berkembang mencakup lepas kunci, sewa dengan sopir, paket tour, acara keluarga, ziarah, pernikahan, serta antar-jemput bandara dan stasiun.",
        tags: ["7 layanan"],
      },
      {
        year: "04",
        title: "Terus melaju",
        text: "Kini pemesanan dapat dilakukan lewat katalog online dan dikonfirmasi langsung melalui WhatsApp, dengan informasi tarif yang jelas sejak awal.",
        tags: ["Booking online"],
      },
    ],
  },
  cta: {
    label: "Kontak",
    title: "Hubungi Kami untuk Penawaran Sewa Mobil & Motor Terbaik!",
    description:
      "Jadikan {businessName} sebagai mitra perjalanan Anda. Hubungi kami untuk mendapatkan penawaran terbaik, baik untuk kebutuhan harian, liburan keluarga, acara rombongan, maupun perjalanan usaha.",
    helperBadge: "Tim kami siap membantu",
    whatsappLabel: "Chat WhatsApp",
    callLabel: "Telepon",
    whatsappMessage: "Halo {businessName}, saya ingin bertanya tentang sewa mobil & motor.",
    secondaryAction: "Atau buat permintaan booking sekarang",
  },
};

function cleanText(value) {
  if (value === null || value === undefined) return "-";
  const text = String(value).trim();
  return text || "-";
}

function resolveString(text, tokens) {
  return text.replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(tokens, key) ? tokens[key] : match,
  );
}

function resolveValue(value, tokens) {
  if (typeof value === "string") return resolveString(value, tokens);
  if (Array.isArray(value)) return value.map((item) => resolveValue(item, tokens));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, resolveValue(item, tokens)]),
    );
  }
  return value;
}

export function buildAboutContent({
  business = {},
  units = [],
  categories = [],
  serviceCount = 7,
} = {}) {
  const source = business && typeof business === "object" ? business : {};
  const tokens = {
    businessName: cleanText(source.business_name),
    serviceArea: cleanText(source.service_area),
    address: cleanText(source.address),
    hours: cleanText(source.hours),
  };
  const resolved = resolveValue(ABOUT_CONTENT, tokens);
  const fleet = Array.isArray(units) ? units : [];
  const categoryList = Array.isArray(categories) ? categories : [];
  const activeFleet = fleet.filter((unit) => unit && unit.active).length;
  const waNumber = cleanText(source.wa_number);
  const phone = cleanText(source.phone);
  const rawWaDigits = waNumber === "-" ? "" : waNumber.replace(/\D/g, "");
  const waDigits = rawWaDigits.startsWith("0")
    ? `62${rawWaDigits.slice(1)}`
    : rawWaDigits;
  const dialDigits = phone === "-" ? "" : phone.replace(/[^\d+]/g, "");
  const whatsappUrl = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(resolved.cta.whatsappMessage)}`
    : "#";

  return {
    hero: {
      ...resolved.hero,
      summary: [
        { label: "Nama perusahaan", value: tokens.businessName },
        { label: "Bidang usaha", value: resolved.hero.businessField },
        { label: "Kantor pusat", value: tokens.address },
        { label: "Armada", value: `${activeFleet} unit` },
        { label: "Kategori", value: `${categoryList.length} pilihan` },
        { label: "Area layanan", value: tokens.serviceArea },
      ],
    },
    story: resolved.story,
    servicesHeading: resolved.servicesHeading,
    quote: resolved.quote,
    visionMission: resolved.visionMission,
    timeline: resolved.timeline,
    cta: {
      ...resolved.cta,
      phone,
      whatsappUrl,
      phoneUrl: dialDigits ? `tel:${dialDigits}` : "#",
      highlights: [
        `${activeFleet} unit armada`,
        `${serviceCount} pilihan layanan`,
        "Konfirmasi via WhatsApp",
      ],
    },
  };
}
