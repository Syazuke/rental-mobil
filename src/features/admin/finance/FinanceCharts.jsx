"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getChartTheme } from "../adminConfig";
import { useTheme } from "@/context/ThemeContext";
import { formatRupiah } from "@/lib/utils/format";
import { periodsOf, recap } from "@/lib/domain/finance";

const short = (v) => new Intl.NumberFormat("id-ID", { notation: "compact" }).format(v);

function result(label, payload) {
  const row = payload?.[0]?.payload;
  if (!row || !("Uang Masuk" in row)) return label;
  const net = row["Uang Masuk"] - row["Uang Keluar"];
  return `${label}: ${net < 0 ? "Rugi" : "Untung"} ${formatRupiah(Math.abs(net))}`;
}

function Chart({ title, data, series }) {
  const { theme } = useTheme();
  const chart = getChartTheme(theme);
  return (
    <section className="bg-surface border border-line rounded-2xl p-4">
      <h2 className="font-bold mb-3">{title}</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <CartesianGrid stroke={chart.grid} vertical={false} />
          <XAxis dataKey="label" tick={chart.tick} />
          <YAxis tick={chart.tick} tickFormatter={short} />
          <Tooltip {...chart.tooltip} formatter={(v) => formatRupiah(v)} labelFormatter={result} cursor={{ fill: "var(--theme-hover)" }} />
          <Legend wrapperStyle={chart.legend} />
          {series.map(([key, color]) => <Bar key={key} dataKey={key} fill={color} />)}
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}

export default function FinanceCharts({ rows, month }) {
  const [mode, setMode] = useState("Harian");
  const { theme } = useTheme();
  const chart = getChartTheme(theme);
  const periods = periodsOf(rows, month);
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {Object.keys(periods).map((key) => (
          <button key={key} onClick={() => setMode(key)} className={`px-4 py-2 rounded-full text-sm font-semibold ${mode === key ? "bg-brand text-brand-fg" : "border border-line"}`}>{key}</button>
        ))}
      </div>
      <Chart title={`Keuangan ${mode}`} data={recap(rows, periods[mode])} series={[["Uang Masuk", chart.revenue], ["Uang Keluar", chart.expense]]} />
    </div>
  );
}
