"use client";

import { useState } from "react";
import { CalendarCheck, CarFront, Gauge, MapPin, Users, X } from "lucide-react";
import { useRental } from "@/context/RentalContext";

const TESTIMONIALS = [
  {
    id: "t-1",
    image_url: "/images/testimonials/testimonial1.jpg",
    title: "Serah Terima SUV Putih",
    location: "Singaparna, Tasikmalaya",
    handover_date: "2 Januari 2026",
  },
  {
    id: "t-2",
    image_url: "/images/testimonials/testimonial2.jpg",
    title: "Serah Terima Daihatsu Luxio",
    location: "Singaparna, Tasikmalaya",
    handover_date: "2 Januari 2026",
  },
  {
    id: "t-3",
    image_url: "/images/testimonials/testimonial3.jpg",
    title: "Serah Terima Honda Brio",
    location: "Singaparna, Tasikmalaya",
    handover_date: "2 Januari 2026",
  },
  {
    id: "t-4",
    image_url: "/images/testimonials/testimonial4.jpg",
    title: "Serah Terima Unit Malam",
    location: "Singaparna, Tasikmalaya",
    handover_date: "25 November 2025",
  },
  {
    id: "t-5",
    image_url: "/images/testimonials/testimonial5.jpg",
    title: "Serah Terima Honda Brio",
    location: "Singaparna, Tasikmalaya",
    handover_date: "12 Desember 2025",
  },
];

export default function StatsAndTestimonials({ stats }) {
  const { units = [], business = {} } = useRental();
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const defaultStats = [
    { icon: CarFront, value: `${units.length * 5}+`, label: "Unit Armada" },
    { icon: Users, value: "1 Rb+", label: "Pelanggan" },
    { icon: CalendarCheck, value: "3+", label: "Tahun Pengalaman" },
    { icon: Gauge, value: "1 Jt+", label: "Kilometer" },
  ];

  const items = Array.isArray(stats) && stats.length > 0 ? stats : defaultStats;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="hero-pattern rounded-[32px] p-6 sm:p-12 text-center text-white">
        <h2 className="text-2xl sm:text-4xl font-extrabold mb-2">
          Sekilas Dalam Angka
        </h2>
        <p className="text-white/80 text-sm max-w-lg mx-auto mb-8">
          Kepercayaan pelanggan menjadi prioritas utama kami dalam memberikan
          armada terbaik.
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {items.map(({ icon: Icon, value, label }) => (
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

      <div>
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">
            Dokumentasi Serah Terima Pelanggan
          </h2>
          <p className="text-sm text-ink-muted max-w-lg mx-auto mt-2">
            Bukti nyata serah terima armada {business.business_name} di Tasikmalaya.
            Klik foto untuk melihat lebih jelas.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {TESTIMONIALS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedPhoto(item)}
              className="group relative bg-surface border border-line rounded-2xl overflow-hidden card-shadow text-left transition hover:border-brand cursor-pointer"
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-elevated">
                <img
                  src={item.image_url}
                  alt={`${item.title} - ${item.location}`}
                  className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <div className="font-bold text-xs text-ink truncate">
                  {item.title}
                </div>
                <div className="flex items-center gap-1 text-[11px] text-ink-muted mt-0.5 truncate">
                  <MapPin className="w-3 h-3 shrink-0 text-brand-text" />
                  <span className="truncate">{item.location}</span>
                </div>
                <div className="text-[10px] text-ink-subtle mt-0.5">
                  {item.handover_date}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-surface border border-line rounded-2xl overflow-hidden max-w-lg w-full shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Tutup pratinjau foto"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={selectedPhoto.image_url}
              alt={selectedPhoto.title}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
            <div className="p-4 border-t border-line-subtle">
              <div className="font-bold text-sm text-ink">
                {selectedPhoto.title}
              </div>
              <div className="text-xs text-ink-muted">
                {selectedPhoto.location} &bull; {selectedPhoto.handover_date}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
