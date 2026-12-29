"use client";

import { useState } from "react";
import { useRental } from "@/context/RentalContext";
import {
  addDaysISO,
  calcDays,
  isValidDateStr,
  priceLabel,
  todayISO,
} from "@/lib/utils/format";
import { DEFAULT_PICKUP_LOCATION } from "@/lib/utils/constants";

export default function HeroBookingForm({ units = [] }) {
  const { openBookingModal } = useRental();
  const activeUnits = units.filter((unit) => unit.active !== false);
  const [heroUnit, setHeroUnit] = useState(activeUnits[0]?.unit_id || "");
  const [heroPickup, setHeroPickup] = useState(DEFAULT_PICKUP_LOCATION);
  const [heroReturn, setHeroReturn] = useState(DEFAULT_PICKUP_LOCATION);
  const [heroStart, setHeroStart] = useState(todayISO(0));
  const [heroEnd, setHeroEnd] = useState(todayISO(1));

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

  return (
    <div className="lg:col-span-5 bg-surface text-ink rounded-[24px] p-6 sm:p-7 card-shadow border border-line">
      <h2 className="text-xl font-bold text-center mb-5">Pesan mobil</h2>
      <form onSubmit={handleQuickHero} className="space-y-3.5">
        <div>
          <label htmlFor="hero-unit" className="text-xs font-medium text-ink-muted mb-1 block">
            Pilih unit kendaraan
          </label>
          <select
            id="hero-unit"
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
          <label htmlFor="hero-pickup" className="text-xs font-medium text-ink-muted mb-1 block">
            Lokasi pengambilan
          </label>
          <input
            id="hero-pickup"
            value={heroPickup}
            onChange={(e) => setHeroPickup(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
          />
        </div>
        <div>
          <label htmlFor="hero-return" className="text-xs font-medium text-ink-muted mb-1 block">
            Lokasi pengembalian
          </label>
          <input
            id="hero-return"
            value={heroReturn}
            onChange={(e) => setHeroReturn(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="hero-start" className="text-xs font-medium text-ink-muted mb-1 block">
              Tanggal sewa
            </label>
            <input
              id="hero-start"
              type="date"
              value={heroStart}
              onChange={(e) => handleHeroStartChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
            />
          </div>
          <div>
            <label htmlFor="hero-end" className="text-xs font-medium text-ink-muted mb-1 block">
              Tanggal kembali
            </label>
            <input
              id="hero-end"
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
  );
}
