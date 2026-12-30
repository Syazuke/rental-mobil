"use client";

import { useState } from "react";
import ArmadaBoard from "../bookings/ArmadaBoard";
import GarageTab from "./GarageTab";

const VIEWS = [["schedule", "Jadwal"], ["vehicles", "Data kendaraan"]];

export default function ArmadaTab(props) {
  const [view, setView] = useState("schedule");

  return (
    <div className="space-y-4">
      <div className="inline-flex gap-1 bg-surface border border-line rounded-xl p-1">
        {VIEWS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className={`rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer ${view === id ? "bg-brand text-brand-fg" : "text-ink-muted"}`}>
            {label}
          </button>
        ))}
      </div>
      {view === "schedule" ? <ArmadaBoard {...props} /> : <GarageTab />}
    </div>
  );
}
