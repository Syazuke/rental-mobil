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
import MorphingButton from "@/components/shared/MorphingButton";
import { MORPH_QUICK_MS, prefersReducedMotion, wait } from "@/lib/utils/motion";

export default function ContactBookingForm({ units = [] }) {
  const { openBookingModal } = useRental();
  const activeUnits = units.filter((unit) => unit.active !== false);
  const [unitId, setUnitId] = useState(activeUnits[0]?.unit_id || "");
  const [pickup, setPickup] = useState(DEFAULT_PICKUP_LOCATION);
  const [start, setStart] = useState(todayISO(0));
  const [end, setEnd] = useState(todayISO(1));
  const [submitState, setSubmitState] = useState("idle");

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

  async function handleQuick(e) {
    e.preventDefault();
    if (submitState !== "idle") return;
    const prefill = { pickup, start, end };
    if (prefersReducedMotion()) {
      openBookingModal(unitId, prefill);
      return;
    }
    setSubmitState("loading");
    await wait(MORPH_QUICK_MS);
    openBookingModal(unitId, prefill);
    setSubmitState("idle");
  }

  return (
    <form onSubmit={handleQuick} className="space-y-3.5">
      <select
        aria-label="Pilih unit kendaraan"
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
        aria-label="Lokasi pengambilan"
        value={pickup}
        onChange={(e) => setPickup(e.target.value)}
        placeholder="Lokasi pengambilan"
        className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/25 text-white placeholder-white/70 text-sm focus:outline-none"
      />
      <div className="grid grid-cols-2 gap-3">
        <input
          aria-label="Tanggal sewa"
          type="date"
          value={start}
          onChange={(e) => handleStartChange(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl bg-white/10 border border-white/25 text-white text-sm focus:outline-none [color-scheme:dark]"
        />
        <input
          aria-label="Tanggal kembali"
          type="date"
          value={end}
          min={start || undefined}
          onChange={(e) => setEnd(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl bg-white/10 border border-white/25 text-white text-sm focus:outline-none [color-scheme:dark]"
        />
      </div>
      <MorphingButton
        state={submitState}
        loadingLabel="Membuka formulir booking"
      >
        Lanjutkan Pemesanan
      </MorphingButton>
    </form>
  );
}
