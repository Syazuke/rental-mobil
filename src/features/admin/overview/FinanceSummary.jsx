"use client";

import { useEffect, useState } from "react";
import { buildJournal, buildStatements } from "@/lib/domain/akuntansi";
import { api } from "@/lib/utils/api";
import { formatRupiah, todayISO } from "@/lib/utils/format";
import { expenseBreakdown, monthlyResult } from "@/lib/domain/grafik";
import { Card, Stat } from "../components/ui";
import { BarList, ColumnChart } from "./Charts";

export default function FinanceSummary({ bookings }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/admin/finance").then((next) => { setData(next); setError(""); }).catch((e) => setError(e.message));
  }, [bookings]);

  if (error && !data) return <p role="alert" className="text-danger-text text-sm">Ringkasan keuangan gagal dimuat: {error}</p>;
  if (!data) return <p className="text-ink-muted text-sm">Memuat ringkasan keuangan...</p>;

  const journal = buildJournal({ rows: data.rows, bookings, extras: data.extras, assets: data.assets });
  const s = buildStatements(journal, todayISO().slice(0, 7), bookings);
  const owed = (code) => -(s.balance[code] || 0) || 0;
  const groups = [
    ["Kas saat ini", [["Kas tunai", s.balance[1101] || 0], ["Bank", s.balance[1102] || 0]]],
    ["Bulan ini", [["Pendapatan", s.revenue], ["Beban", s.expense], ["Laba (rugi)", s.profit]]],
    ["Piutang dan titipan uang", [["Piutang sewa selesai", s.balance[1103] || 0], ["Uang muka pelanggan", owed(2101)], ["Jaminan pelanggan", owed(2102)], ["Utang rekanan", owed(2103)]]],
  ];

  return (
    <div className="space-y-4">
      {s.warnings.map((w) => <p key={w} role="alert" className="border border-line rounded-lg p-3 text-sm text-danger-text">{w}</p>)}
      {groups.map(([title, cards]) => (
        <Card key={title} title={title}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {cards.map(([label, value]) => <Stat key={label} label={label} value={formatRupiah(value)} />)}
          </div>
        </Card>
      ))}
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <ColumnChart
          title="Pendapatan dan beban 6 bulan"
          items={monthlyResult(journal, todayISO().slice(0, 7)).map((m) => ({ ...m, label: new Date(`${m.month}-01T00:00:00`).toLocaleDateString("id-ID", { month: "short", year: "2-digit" }) }))}
          series={[{ key: "revenue", label: "Pendapatan", tone: "bg-emerald-500" }, { key: "expense", label: "Beban", tone: "bg-red-500" }]}
          format={formatRupiah}
        />
        <BarList title="Beban bulan ini" items={expenseBreakdown(journal, todayISO().slice(0, 7))} format={formatRupiah} empty="Belum ada beban bulan ini." />
      </div>
    </div>
  );
}
