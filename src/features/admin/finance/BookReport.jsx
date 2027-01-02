"use client";

import { useState } from "react";
import * as XLSX from "xlsx-js-style";
import { useRental } from "@/context/RentalContext";
import { buildLedger, periodRange, reportText } from "@/lib/domain/ledger";
import { formatRupiah as rp, todayISO } from "@/lib/utils/format";
import Closing from "./Closing";
import { BUTTON, FIELD, Card, Segmented, Stat, Table, shortDate } from "../components/ui";
import NamaNik from "@/features/admin/components/NamaNik";


function download(l, owner) {
  const wb = XLSX.utils.book_new();
  const add = (name, data) => {
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws["!cols"] = data[0].map((_, i) => ({ wch: i === 2 ? 48 : 16 }));
    XLSX.utils.book_append_sheet(wb, ws, name);
  };
  const head = ["Tanggal", "Akun", "Keterangan", "Metode", "Masuk", "Keluar", ...(owner ? ["Saldo"] : []), "Diinput oleh"];
  const line = (e) => [e.trx_date, e.category, e.label, e.method, e.in, e.out, ...(owner ? [e.balance] : []), e.created_by];
  add("Jurnal Kas", [head, ...l.entries.map(line)]);
  add("Buku Besar", [[...head.slice(0, 6), "Diinput oleh"], ...l.accounts.flatMap((a) => [...a.entries.map((e) => [...line(e).slice(0, 6), e.created_by]), ...(owner ? [["", `Total ${a.name}`, "", "", a.in, a.out]] : [])])]);
  add("Ringkasan", [["Pos", "Jumlah"], ...(owner ? [["Saldo sebelumnya", l.opening]] : []), ...(owner ? [["Masuk", l.in], ["Keluar", l.out], ["Saldo akhir", l.closing], ["Tunai", l.cash], ["Bank", l.bank]] : []), ["Jaminan dipegang", l.deposit]]);
  XLSX.writeFile(wb, `buku-besar-${l.from}-${l.to}.xlsx`);
}

export default function BookReport({ rows, bookings, extras, owner, salary, showToast }) {
  const { units } = useRental();
  const [mode, setMode] = useState("Harian");
  const [date, setDate] = useState(todayISO());
  const [view, setView] = useState("Laporan");
  const l = buildLedger({ rows, bookings, units, extras, ...Object.fromEntries(periodRange(mode, date).map((v, i) => [i ? "to" : "from", v])) });
  const text = reportText(l, owner) + (salary ? "" : "\n(belum termasuk gaji)");

  const cards = [...(owner ? [["Saldo sebelumnya", l.opening], ["Masuk", l.in], ["Keluar", l.out], ["Saldo akhir", l.closing], ["Saldo tunai", l.cash], ["Saldo bank", l.bank]] : []), ["Jaminan dipegang", l.deposit]];

  return (
    <div className="space-y-5">
      <Segmented options={["Laporan", "Buku Besar", "Tutup Kas & Buku"]} value={view} onChange={setView} />
      {view === "Tutup Kas & Buku" ? <Closing owner={owner} salary={salary} showToast={showToast} /> : (
        <>
          <Card>
            <div className="flex flex-wrap items-center gap-2">
              <Segmented options={["Harian", "Mingguan", "Bulanan"]} value={mode} onChange={setMode} />
              <input type="date" aria-label="Tanggal laporan" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className={FIELD.replace("w-full", "w-auto")} />
              <span className="text-sm text-ink-muted mr-auto">{l.from === l.to ? shortDate(l.from) : `${shortDate(l.from)} – ${shortDate(l.to)}`}</span>
              <button className={BUTTON} onClick={() => navigator.clipboard.writeText(text).then(() => showToast("Laporan disalin."), () => showToast("Gagal menyalin. Blok teks laporan lalu salin.", "error"))}>Salin untuk WhatsApp</button>
              <button className={BUTTON} onClick={() => download(l, owner)}>Unduh Excel</button>
            </div>
          </Card>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            {cards.map(([label, value]) => <Stat key={label} label={label} value={rp(value)} tone={value < 0 ? "text-danger-text" : "text-brand-text"} />)}
          </div>
        </>
      )}
      {view === "Laporan" && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 items-start">
          <Card title="Teks laporan" description="Sama dengan yang disalin ke WhatsApp">
            <pre className="text-sm whitespace-pre-wrap break-words max-h-[32rem] overflow-y-auto">{text}</pre>
          </Card>
          {owner && <div className="space-y-4 min-w-0">
            <Table title="Buku Besar per Akun" head={["Akun", "Transaksi", "Masuk", "Keluar"]} rows={l.accounts.map((a) => ({ key: a.name, cells: [a.name, a.entries.length, rp(a.in), rp(a.out)] }))} />
            <Table title="Hasil per Unit" head={["Unit", "Masuk", "Keluar"]} rows={l.units.map((u) => ({ key: u.name, cells: [u.name, rp(u.in), rp(u.out)] }))} />
          </div>}
        </div>
      )}
      {view === "Buku Besar" && (
        <>
          <Table title="Jurnal Kas" head={["Tanggal", "Akun", "Keterangan", "Metode", "Masuk", "Keluar", ...(owner ? ["Saldo"] : []), "Diinput oleh"]} rows={l.entries.map((e) => ({ key: e.id, cells: [e.trx_date, e.category, e.label, e.method, rp(e.in), rp(e.out), ...(owner ? [rp(e.balance)] : []), e.created_by] }))} />
          <Table title="Piutang Saat Ini" head={["Booking", "Penyewa", "Sisa"]} rows={l.receivables.map((b) => ({ key: b.booking_id, cells: [b.booking_id, <NamaNik nama={b.customer_name} nik={b.nik_masked} phone={b.phone_number} />, rp(b.due)] }))} />
          <Table title="Transaksi Dibatalkan" head={["Tanggal", "Akun", "Jumlah", "Alasan", "Diinput", "Dibatalkan"]} rows={l.cancelled.map((r) => ({ key: r.id, cells: [r.trx_date, r.category, rp(r.amount), r.cancel_reason, r.created_by, r.cancelled_by || "-"] }))} />
        </>
      )}
    </div>
  );
}
