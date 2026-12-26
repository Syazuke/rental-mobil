"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_GRID, CHART_LEGEND, CHART_TICK, CHART_TOOLTIP } from "./adminConfig";
import { formatRupiah } from "@/lib/format";
import { periodsOf, recap } from "@/lib/finance";

const short = (v) => new Intl.NumberFormat("id-ID", { notation: "compact" }).format(v);

function result(label, payload) {
  const row = payload?.[0]?.payload;
  if (!row || !("Uang Masuk" in row)) return label;
  const net = row["Uang Masuk"] - row["Uang Keluar"];
  return `${label}: ${net < 0 ? "Rugi" : "Untung"} ${formatRupiah(Math.abs(net))}`;
}

function Chart({ title, data, series }) {
  return (
    <section className="bg-surface border border-line rounded-2xl p-4">
      <h2 className="font-bold mb-3">{title}</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <CartesianGrid stroke={CHART_GRID} vertical={false} />
          <XAxis dataKey="label" tick={CHART_TICK} />
          <YAxis tick={CHART_TICK} tickFormatter={short} />
          <Tooltip {...CHART_TOOLTIP} formatter={(v) => formatRupiah(v)} labelFormatter={result} cursor={{ fill: "rgba(255,255,255,0.05)" }} />
          <Legend wrapperStyle={CHART_LEGEND} />
          {series.map(([key, color]) => <Bar key={key} dataKey={key} fill={color} />)}
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}

export default function FinanceCharts({ rows, month }) {
  const [mode, setMode] = useState("Harian");
  const periods = periodsOf(rows, month);
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {Object.keys(periods).map((key) => (
          <button key={key} onClick={() => setMode(key)} className={`px-4 py-2 rounded-full text-xs font-semibold ${mode === key ? "bg-brand text-black" : "border border-line"}`}>{key}</button>
        ))}
      </div>
      <Chart title={`Keuangan ${mode}`} data={recap(rows, periods[mode])} series={[["Uang Masuk", "#34d399"], ["Uang Keluar", "#f87171"]]} />
    </div>
  );
}
