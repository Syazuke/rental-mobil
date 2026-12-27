"use client";

import Link from "next/link";
import { useState } from "react";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { ARTICLES } from "@/lib/data/mockData";
import { useRental } from "@/context/RentalContext";
import {
  addDaysISO,
  calcDays,
  formatRupiah,
  isValidDateStr,
  priceLabel,
  todayISO,
} from "@/lib/utils/format";
import { RENTAL_LOCATION } from "@/lib/utils/location";
import { DEFAULT_PICKUP_LOCATION } from "@/lib/utils/constants";
import LocationMap from "@/components/shared/LocationMap";

export default function HubungiKamiPage() {
  const { business, units, openBookingModal } = useRental();
  const activeUnits = units.filter((u) => u.active);
  const [unitId, setUnitId] = useState(activeUnits[0]?.unit_id || "UNT-001");
  const [pickup, setPickup] = useState(DEFAULT_PICKUP_LOCATION);
  const [start, setStart] = useState(todayISO(0));
  const [end, setEnd] = useState(todayISO(1));

  function handleStartChange(val) {
    if (
      isValidDateStr(start) &&
      isValidDateStr(end) &&
      end >= start &&
      isValidDateStr(val)
    ) {
      const days = calcDays(start, end);
      setEnd(addDaysISO(val, days));
    }
    setStart(val);
  }

  function handleQuick(e) {
    e.preventDefault();
    openBookingModal(unitId, { pickup, start, end });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-2">
          Hubungi Kami
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        <div className="lg:col-span-5 hero-pattern text-white rounded-[28px] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-center mb-5">Pesan mobil</h2>
          <form onSubmit={handleQuick} className="space-y-3.5">
            <select
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/25 text-white text-sm focus:outline-none"
            >
              {activeUnits.map((u) => (
                <option
                  key={u.unit_id}
                  value={u.unit_id}
                  className="bg-zinc-900 text-zinc-100"
                >
                  {u.unit_name} — {priceLabel(u.price)}
                </option>
              ))}
            </select>
            <input
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              placeholder="Lokasi pengambilan"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/25 text-white placeholder-white/70 text-sm focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={start}
                onChange={(e) => handleStartChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/10 border border-white/25 text-white text-sm focus:outline-none [color-scheme:dark]"
              />
              <input
                type="date"
                value={end}
                min={start || undefined}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/10 border border-white/25 text-white text-sm focus:outline-none [color-scheme:dark]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition cursor-pointer"
            >
              Lanjutkan Pemesanan
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 rounded-[28px] overflow-hidden relative bg-elevated h-[400px] sm:h-[380px] lg:h-auto lg:min-h-[340px] border border-line">
          <LocationMap businessName={business.business_name} className="absolute inset-0 w-full h-full" />
          <div className="absolute left-4 right-4 bottom-4 sm:right-auto sm:max-w-xs bg-chrome-blur backdrop-blur rounded-2xl p-4 shadow-lg border border-line">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-text mb-1">
              <MapPin className="w-3.5 h-3.5" /> Area Layanan Utama
            </div>
            <div className="text-sm font-bold text-ink">{business.address}</div>
            <p className="text-xs text-ink-muted mt-0.5 mb-2.5">
              {business.service_area}
            </p>
            <a
              href={RENTAL_LOCATION.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-brand-fg font-semibold text-xs hover:bg-brand-hover transition"
            >
              <Navigation className="w-3.5 h-3.5" /> Buka Google Maps
            </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
        {[
          { icon: MapPin, label: "Alamat", value: business.address },
          { icon: Mail, label: "Email", value: business.email },
          { icon: Phone, label: "Telepon / WA", value: business.phone },
          { icon: Clock, label: "Jam Buka", value: business.hours },
        ].map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-surface border border-line card-shadow"
          >
            <div className="w-11 h-11 rounded-full bg-brand text-brand-fg flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <div className="text-ink-muted">{label}</div>
              <div className="font-bold text-ink mt-0.5">{value}</div>
            </div>
          </div>
        ))}
      </div>

      <section>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-ink text-center mb-8">
          Artikel dan berita terbaru
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ARTICLES.map((a) => (
            <article
              key={a.title}
              className="bg-surface rounded-2xl overflow-hidden border border-line hover:border-brand/50 hover:shadow-md transition"
            >
              <img
                src={a.img}
                alt={a.title}
                className="w-full aspect-[16/10] object-cover"
              />
              <div className="p-5">
                <div className="text-xs text-ink-muted mb-1.5">
                  {a.tag} / {a.date}
                </div>
                <h3 className="font-bold text-base text-ink">{a.title}</h3>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
