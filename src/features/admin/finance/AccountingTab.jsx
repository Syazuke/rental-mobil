"use client";

import { useEffect, useState } from "react";
import { buildJournal, buildStatements, COA } from "@/lib/domain/akuntansi";
import { api } from "@/lib/utils/api";
import { formatRupiah as rp, todayISO } from "@/lib/utils/format";
import AssetsSection from "./AssetsSection";
import { BUTTON, Card, FIELD, PageHeader, Stat, Table } from "../components/ui";

export default function AccountingTab({ bookings, showToast }) {
  const [data, setData] = useState(null);
  const [month, setMonth] = useState(todayISO().slice(0, 7));
  const [account, setAccount] = useState(1101);

  const [error, setError] = useState("");

  const load = () => api("/api/admin/finance").then((d) => { setData(d); setError(""); }).catch((e) => { setError(e.message); showToast(e.message, "error"); });
  useEffect(() => { load(); }, []);

  if (!data) {
    if (!error) return <p className="text-ink-muted">Memuat...</p>;
    return (
      <div role="alert" className="space-y-3">
        <p className="text-danger-text">{error}</p>
        <button type="button" onClick={load} className={BUTTON}>Coba lagi</button>
      </div>
    );
  }

  const journal = buildJournal({ rows: data.rows, bookings, extras: data.extras, assets: data.assets });
  const s = buildStatements(journal, month, bookings);
  const ledger = journal.filter((e) => e.date.startsWith(month)).flatMap((e, i) => e.lines.filter((l) => l.account === account).map((l) => ({ ...e, ...l, key: `${i}-${e.ref}` })));
  const groups = [
    ["Laba rugi bulan ini", [["Pendapatan", s.revenue], ["Beban", s.expense], ["Laba (rugi)", s.profit]]],
    ["Posisi keuangan akhir bulan", [["Aset", s.assets], ["Liabilitas", s.liabilities], ["Ekuitas", s.equity]]],
    ["Arus kas", [["Kas awal", s.openingCash + s.flow.awal], ["Operasi", s.flow.operasi], ["Investasi", s.flow.investasi], ["Pendanaan", s.flow.pendanaan], ["Kas akhir", s.closingCash]]],
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Akuntansi" description="Pendapatan dan piutang diakui saat kendaraan kembali, jadi bisa berbeda dari menu Ringkasan (uang masuk) dan Tagihan (termasuk sewa yang belum selesai). Kebijakan ini masih perlu disahkan Owner.">
        <input type="month" aria-label="Bulan" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} className={FIELD.replace("w-full", "w-auto")} />
      </PageHeader>

      {data.salaryHidden && <p className="text-sm text-ink-muted">Angka di halaman ini belum termasuk gaji, jadi laba, kas, dan bank tampak lebih besar daripada sebenarnya.</p>}

      {s.warnings.map((w) => <p key={w} role="alert" className="border border-line rounded-lg p-3 text-sm text-danger-text">{w}</p>)}

      {groups.map(([title, cards]) => (
        <Card key={title} title={title}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {cards.map(([label, value]) => <Stat key={label} label={label} value={rp(value)} />)}
          </div>
        </Card>
      ))}

      <Table
        title={`Neraca Saldo (${s.assets === s.liabilities + s.equity ? "seimbang" : "TIDAK seimbang"})`}
        head={["Kode", "Akun", "Debit", "Kredit", ""]}
        rows={Object.entries(s.balance).filter(([, v]) => v).map(([code, v]) => ({
          key: code,
          cells: [code, COA[code], v > 0 ? rp(v) : "", v < 0 ? rp(-v) : "", <button key="b" type="button" onClick={() => setAccount(Number(code))} className="underline cursor-pointer">Rincian</button>],
        }))}
      />

      <Table
        title={`Buku Besar: ${account} ${COA[account]}`}
        head={["Tanggal", "Keterangan", "Referensi", "Debit", "Kredit"]}
        rows={ledger.map((l) => ({ key: l.key, cells: [l.date, l.memo, l.ref, l.debit ? rp(l.debit) : "", l.credit ? rp(l.credit) : ""] }))}
      />

      <AssetsSection data={data} bookings={bookings} month={month} reload={load} showToast={showToast} />
    </div>
  );
}
