"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Car,
  CarFront,
  Clock,
  Gauge,
  MapPin,
  Navigation,
  Wallet,
} from "lucide-react";
import { useRental } from "@/context/RentalContext";
import {
  addDaysISO,
  calcDays,
  formatRupiah,
  isValidDateStr,
  priceLabel,
  todayISO,
} from "@/lib/format";
import { RENTAL_LOCATION } from "@/lib/location";
import { DEFAULT_PICKUP_LOCATION } from "@/lib/constants";
import VehicleCard from "@/components/VehicleCard";
import LocationMap from "@/components/LocationMap";
import ServicesSection from "@/components/ServicesSection";
import RentalStepsSection from "@/components/RentalStepsSection";

const HOME_FEATURES = [
  {
    icon: MapPin,
    title: "Ketersediaan",
    text: "Temukan mobil yang tersedia sesuai tanggal perjalanan Anda dengan status real-time.",
    accent: true,
  },
  {
    icon: Car,
    title: "Kenyamanan",
    text: "Armada terawat, bersih, dan nyaman untuk perjalanan dalam kota maupun luar kota.",
    accent: false,
  },
  {
    icon: Wallet,
    title: "Hemat biaya",
    text: "Bandingkan tarif transparan dan hitung estimasi biaya sewa sebelum konfirmasi.",
    accent: false,
  },
];

const HOME_STEPS = [
  [
    "1",
    "Pilih mobil",
    "Jelajahi katalog kendaraan dan pilih unit yang sesuai kebutuhan perjalanan Anda.",
  ],
  [
    "2",
    "Tentukan jadwal",
    "Atur tanggal mulai dan selesai sewa untuk mendapatkan estimasi biaya otomatis.",
  ],
  [
    "3",
    "Konfirmasi WhatsApp",
    "Kirim permintaan booking dan lanjutkan konfirmasi jadwal bersama admin kami.",
  ],
  [
    "4",
    "Siap berangkat",
    "Unit siap diambil atau diantar ke lokasi pilihan Anda tepat waktu.",
  ],
];

const HOME_STATS = [
  { icon: CarFront, value: "20 Rb+", label: "Pelanggan" },
  { icon: CalendarCheck, value: "10+", label: "Tahun Pengalaman" },
  { icon: Gauge, value: "20 Jt+", label: "Kilometer" },
];

export default function HomePage() {
  const router = useRouter();
  const { business, units, getCategoryName, openBookingModal } = useRental();
  const activeUnits = units.filter((u) => u.active);
  const featured = activeUnits.slice(0, 6);

  const [heroUnit, setHeroUnit] = useState(
    activeUnits[0]?.unit_id || "UNT-001",
  );
  const [heroPickup, setHeroPickup] = useState(DEFAULT_PICKUP_LOCATION);
  const [heroReturn, setHeroReturn] = useState(DEFAULT_PICKUP_LOCATION);
  const [heroStart, setHeroStart] = useState(todayISO(0));
  const [heroEnd, setHeroEnd] = useState(todayISO(1));
  const [bannerQuery, setBannerQuery] = useState("");

  const stats = [
    { icon: CarFront, value: `${units.length * 10}+`, label: "Unit Armada" },
    ...HOME_STATS,
  ];

  function handleHeroStartChange(val) {
    if (
      isValidDateStr(heroStart) &&
      isValidDateStr(heroEnd) &&
      heroEnd >= heroStart &&
      isValidDateStr(val)
    ) {
      const days = calcDays(heroStart, heroEnd);
      setHeroEnd(addDaysISO(val, days));
    }
    setHeroStart(val);
  }

  function handleQuickHero(e) {
    e.preventDefault();
    openBookingModal(heroUnit, {
      pickup: heroPickup,
      returnLoc: heroReturn,
      start: heroStart,
      end: heroEnd,
    });
  }

  function handleBannerSearch(e) {
    e.preventDefault();
    router.push(`/kendaraan?q=${encodeURIComponent(bannerQuery.trim())}`);
  }

  return (
    <div>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24">
        <div className="hero-pattern rounded-[32px] p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center text-white overflow-hidden">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] mb-4">
                {business.tagline}
              </h1>
              <p className="text-white/85 text-sm sm:text-base max-w-xl leading-relaxed mb-7">
                {business.subtitle}
              </p>
              <div className="flex flex-wrap gap-3 mb-6">
                <Link
                  href="/kendaraan"
                  className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition shadow-lg"
                >
                  Lihat semua mobil
                </Link>
                <button
                  onClick={() => openBookingModal()}
                  className="px-6 py-3 rounded-xl btn-hero-secondary font-semibold text-sm transition cursor-pointer"
                >
                  Pesan via WhatsApp
                </button>
              </div>
            </div>
            <div className="hidden sm:block mt-2">
              <img
                src="/images/hero-car.jpg"
                alt="Mobil Rental Unggulan"
                className="w-full max-w-lg rounded-2xl object-cover shadow-2xl ring-1 ring-brand/30"
              />
            </div>
          </div>

          <div className="lg:col-span-5 bg-surface text-ink rounded-[24px] p-6 sm:p-7 card-shadow border border-line">
            <h2 className="text-xl font-bold text-center mb-5">Pesan mobil</h2>
            <form onSubmit={handleQuickHero} className="space-y-3.5">
              <div>
                <label className="text-xs font-medium text-ink-muted mb-1 block">
                  Pilih unit kendaraan
                </label>
                <select
                  value={heroUnit}
                  onChange={(e) => setHeroUnit(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
                >
                  {activeUnits.map((u) => (
                    <option key={u.unit_id} value={u.unit_id}>
                      {u.unit_name} — {priceLabel(u.price)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-muted mb-1 block">
                  Lokasi pengambilan
                </label>
                <input
                  value={heroPickup}
                  onChange={(e) => setHeroPickup(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-ink-muted mb-1 block">
                  Lokasi pengembalian
                </label>
                <input
                  value={heroReturn}
                  onChange={(e) => setHeroReturn(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-ink-muted mb-1 block">
                    Tanggal sewa
                  </label>
                  <input
                    type="date"
                    value={heroStart}
                    onChange={(e) => handleHeroStartChange(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-ink-muted mb-1 block">
                    Tanggal kembali
                  </label>
                  <input
                    type="date"
                    value={heroEnd}
                    min={heroStart || undefined}
                    onChange={(e) => setHeroEnd(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 mt-1 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition cursor-pointer"
              >
                Pesan sekarang
              </button>
            </form>
          </div>
        </div>
      </section>

      <RentalStepsSection />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Pilih mobil yang cocok untuk Anda
          </h2>
          <Link
            href="/kendaraan"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-brand-text transition"
          >
            <span>Lihat semua</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((unit) => (
            <VehicleCard
              key={unit.unit_id}
              unit={unit}
              categoryName={getCategoryName(unit.category_id)}
            />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="hero-pattern rounded-[32px] p-6 sm:p-12 text-center text-white">
          <h2 className="text-2xl sm:text-4xl font-extrabold mb-2">
            Sekilas Dalam Angka
          </h2>
          <p className="text-white/80 text-sm max-w-lg mx-auto mb-8">
            Kepercayaan pelanggan menjadi prioritas utama kami dalam memberikan
            armada terbaik.
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {stats.map(({ icon: Icon, value, label }) => (
              <div
                key={label}
                className="bg-surface border border-line text-ink rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-3.5 text-left"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-brand text-brand-fg flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <div className="font-extrabold text-lg sm:text-xl leading-none">
                    {value}
                  </div>
                  <div className="text-[11px] sm:text-xs text-ink-muted mt-1">
                    {label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-[32px] border border-line bg-surface card-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-text mb-3">
              <MapPin className="w-4 h-4" /> Lokasi Rental
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink mb-3">
              Kunjungi lokasi kami
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed mb-5">
              {business.address}
            </p>
            <div className="space-y-2.5 text-sm text-ink-muted mb-6">
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-brand-text mt-0.5 shrink-0" />
                <span>{business.hours}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-text mt-0.5 shrink-0" />
                <span>{business.service_area}</span>
              </div>
            </div>
            <a
              href={RENTAL_LOCATION.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition"
            >
              <Navigation className="w-4 h-4" /> Buka di Google Maps
            </a>
          </div>
          <div className="relative lg:col-span-7 h-[320px] sm:h-[380px] lg:h-auto lg:min-h-[380px] bg-elevated">
            <LocationMap className="absolute inset-0 w-full h-full" />
          </div>
        </div>
      </section>
    </div>
  );
}
