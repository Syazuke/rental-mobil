"use client";

import { useEffect, useState } from "react";
import { buildJournal, buildStatements } from "@/lib/domain/akuntansi";
import { api } from "@/lib/utils/api";
import { formatRupiah, todayISO } from "@/lib/utils/format";
import { expenseBreakdown, monthlyResult } from "@/lib/domain/grafik";
import { Card, Stat } from "../components/ui";
import { BarList, ColumnChart } from "./Charts";

// Ringkasan untuk owner: uang di atas, `children` (operasional) di tengah, grafik di bawah.
export default function FinanceSummary({ bookings, children, refreshToken }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    api("/api/admin/finance").then((next) => { setData(next); setError(""); }).catch((e) => setError(e.message));
  }, [bookings, attempt, refreshToken]);

  // Bagian operasional tetap tampil walau keuangan masih dimuat atau gagal.
  if (!data) {
    return (
      <>
        {error ? (
          <p role="alert" className="text-danger-text text-sm">
            Ringkasan keuangan gagal dimuat: {error}{" "}
            <button onClick={() => setAttempt(attempt + 1)} className="font-semibold underline cursor-pointer">Coba lagi</button>
          </p>
        ) : <p className="text-ink-muted text-sm">Memuat ringkasan keuangan...</p>}
        {children}
      </>
    );
  }

  const month = todayISO().slice(0, 7);
  const journal = buildJournal({ rows: data.rows, bookings, extras: data.extras, assets: data.assets });
  const s = buildStatements(journal, month, bookings);
  const months = monthlyResult(journal, month);
  const last = months[months.length - 2];
  const versus = (now, before) => `Bulan lalu ${formatRupiah(before)}${now === before ? "" : now > before ? ", naik" : ", turun"}`;
  const owed = (code) => -(s.balance[code] || 0) || 0;
  const unpaid = bookings.reduce((n, b) => n + (Number(b.due) || 0), 0);
  const expenses = expenseBreakdown(journal, month);
  const top = expenses.slice(0, 5);
  const rest = expenses.slice(5).reduce((n, e) => n + e.value, 0);
  if (rest) top.push({ label: `${expenses.length - 5} kategori lainnya`, value: rest });
  const misc = expenses.find((e) => e.label === "Lain-lain")?.value || 0;

  const row = (cards) => (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map(([label, value, hint, tone]) => <Stat key={label} label={label} value={formatRupiah(value)} hint={hint} tone={tone} />)}
    </div>
  );

  return (
    <>
      {data.salaryHidden && <p className="text-sm text-ink-muted">Angka di halaman ini belum termasuk gaji, jadi laba, kas, dan bank tampak lebih besar daripada sebenarnya.</p>}
      {s.warnings.map((w) => <p key={w} role="alert" className="border border-line rounded-lg p-3 text-sm text-danger-text">{w}</p>)}
      <Card title="Keuangan bulan ini">
        {row([
          ["Pendapatan", s.revenue, versus(s.revenue, last.revenue)],
          ["Beban", s.expense, versus(s.expense, last.expense)],
          ["Laba (rugi)", s.profit, versus(s.profit, last.revenue - last.expense), s.profit < 0 ? "text-danger-text" : undefined],
          ["Kas dan bank saat ini", (s.balance[1101] || 0) + (s.balance[1102] || 0), `Tunai ${formatRupiah(s.balance[1101] || 0)}, bank ${formatRupiah(s.balance[1102] || 0)}`],
        ])}
      </Card>
      <Card title="Tagihan dan titipan">
        {row([
          ["Belum dibayar pelanggan", unpaid, `Dari sewa selesai ${formatRupiah(s.balance[1103] || 0)}`, "text-brand-text"],
          ["Utang rekanan", owed(2103)],
          ["Uang muka pelanggan", owed(2101)],
          ["Jaminan pelanggan", owed(2102)],
        ])}
      </Card>
      {children}
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <ColumnChart
          title="Pendapatan dan beban 6 bulan"
          items={months.map((m) => ({ ...m, label: new Date(`${m.month}-01T00:00:00`).toLocaleDateString("id-ID", { month: "short", year: "2-digit" }) }))}
          series={[{ key: "revenue", label: "Pendapatan", tone: "bg-success-solid" }, { key: "expense", label: "Beban", tone: "bg-danger-solid" }]}
          format={formatRupiah}
        />
        <div className="space-y-2">
          <BarList title="Beban terbesar bulan ini" items={top} format={formatRupiah} empty="Belum ada beban bulan ini." />
          {misc > s.expense * 0.3 && <p className="text-xs text-danger-text">"Lain-lain" lebih dari 30% beban. Cek keterangannya di Transaksi.</p>}
        </div>
      </div>
    </>
  );
}
