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
import { SHORT_PICKUP_LOCATION } from "@/lib/utils/constants";
import MorphingButton from "@/components/shared/MorphingButton";
import { MORPH_QUICK_MS, prefersReducedMotion, wait } from "@/lib/utils/motion";

export default function HeroBookingForm({ units = [] }) {
  const { openBookingModal } = useRental();
  const activeUnits = units.filter((unit) => unit.active !== false);
  const [heroUnit, setHeroUnit] = useState("");
  const [heroPickup, setHeroPickup] = useState(SHORT_PICKUP_LOCATION);
  const [heroReturn, setHeroReturn] = useState(SHORT_PICKUP_LOCATION);
  const [heroStart, setHeroStart] = useState(todayISO(0));
  const [heroEnd, setHeroEnd] = useState(todayISO(1));
  const [submitState, setSubmitState] = useState("idle");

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

  async function handleQuickHero(e) {
    e.preventDefault();
    if (submitState !== "idle" || !heroUnit) return;
    const prefill = {
      pickup: heroPickup,
      returnLoc: heroReturn,
      start: heroStart,
      end: heroEnd,
    };
    if (prefersReducedMotion()) {
      openBookingModal(heroUnit, prefill);
      return;
    }
    setSubmitState("loading");
    await wait(MORPH_QUICK_MS);
    openBookingModal(heroUnit, prefill);
    setSubmitState("idle");
  }

  return (
    <div className="lg:col-span-5 xl:col-span-4 bg-surface text-ink rounded-[24px] p-5 sm:p-7 card-shadow border border-line">
      <h2 className="text-xl font-bold text-center mb-4 sm:mb-5">Pesan Kendaraan</h2>
      <form onSubmit={handleQuickHero} className="space-y-3.5">
        <div>
          <label htmlFor="hero-unit" className="text-xs font-medium text-ink-muted mb-1 block">
            Pilih unit kendaraan
          </label>
          <select
            id="hero-unit"
            value={heroUnit}
            onChange={(e) => setHeroUnit(e.target.value)}
            required
            aria-required="true"
            aria-describedby={!heroUnit ? "hero-unit-hint" : undefined}
            className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
          >
            <option value="" disabled>
              Pilih unit
            </option>
            {activeUnits.map((u) => (
              <option key={u.unit_id} value={u.unit_id}>
                {u.unit_name} — {priceLabel(u.price)}
              </option>
            ))}
          </select>
          {!heroUnit && (
            <p id="hero-unit-hint" className="mt-1.5 text-[11px] font-medium text-ink-muted">
              Pilih unit terlebih dahulu untuk melanjutkan.
            </p>
          )}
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
        <MorphingButton
          state={submitState}
          loadingLabel="Membuka formulir booking"
          disabled={!heroUnit}
          className="mt-1 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Pesan sekarang
        </MorphingButton>
      </form>
    </div>
  );
}
