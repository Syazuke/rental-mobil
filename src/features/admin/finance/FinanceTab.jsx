"use client";

import { canSeePayroll, hasFullAccess } from "@/lib/domain/roles";
import { useCallback, useEffect, useRef, useState } from "react";
import NamaNik from "@/features/admin/components/NamaNik";
import FinanceCharts from "./FinanceCharts";
import { useRental } from "@/context/RentalContext";
import FinanceExtras from "./FinanceExtras";
import BillActions from "./BillActions";
import dynamic from "next/dynamic";
const BookReport = dynamic(() => import("./BookReport"));
import { Card, Field, FIELD, BUTTON, PageHeader, Stat, Table } from "../components/ui";
import { api } from "@/lib/utils/api";
import SheetButton from "./SheetButton";
import PartnerSection from "./PartnerSection";
const downloadFinanceReport = async (data) => (await import("@/lib/domain/financeExport")).downloadFinanceReport(data);
import { depositHeld } from "@/lib/domain/guards";
import { formatRupiah, getOverdueBookings } from "@/lib/utils/format";
import { billing, billUrgency, sortTransactionsNewestFirst, BOOKING_REQUIRED, CATEGORIES, EXPENSES, NON_CASH, REFUNDS, summarize } from "@/lib/domain/finance";

const URL = "/api/admin/finance";

// NIK dan alamat hanya diambil untuk owner, saat Excel diunduh.
async function exportFinance(data, showToast) {
  try {
    const renters = hasFullAccess(data.role) ? (await api("/api/admin/renters")).rows : [];
    await downloadFinanceReport({ ...data, renters });
  } catch (e) {
    showToast(e.message, "error");
  }
}
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

export default function FinanceTab({ section, role, title, bookings, refreshToken, showToast }) {
  const [rows, setRows] = useState([]);
  const [month, setMonth] = useState(today().slice(0, 7));
  const [form, setForm] = useState({ trx_date: today(), category: "DP", booking_id: "", method: "Transfer", amount: "", description: "", plate: "" });
  const [more, setMore] = useState({ extras: [], payroll: [] });
  const [saving, setSaving] = useState(false);
  const [action, setAction] = useState(null);
  const { reload, business, units } = useRental();

  // silent: refresh otomatis tidak memunculkan pesan galat setiap 30 detik.
  const load = useCallback((silent) => api(URL).then((d) => { setRows(d.rows); setMore(d); }).catch((e) => silent || showToast(e.message, "error")), [showToast]);
  useEffect(() => { if (refreshToken) load(true); else load(); }, [refreshToken]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function send(body, done) {
    setSaving(true);
    try {
      await api(URL, "POST", body);
      await load();
      await reload();
      done?.();
      showToast("Transaksi tersimpan.");
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setSaving(false);
    }
  }

  function submit(e) {
    e.preventDefault();
    send({ ...form, plate: EXPENSES.includes(form.category) ? form.plate : "", amount: Number(form.amount) }, () => setForm({ ...form, amount: "", description: "", booking_id: "", plate: "" }));
  }

  function cancel(id) {
    const reason = window.prompt("Alasan batal:");
    if (reason?.trim()) send({ cancel_id: id, reason });
  }

  const owner = hasFullAccess(role);
  const salary = canSeePayroll(role);
  const canExport = ["finance", "transactions", "bills", "books", "payroll"].includes(section);
  const categories = salary ? CATEGORIES : CATEGORIES.filter((c) => c !== "Gaji");
  const s = summarize(rows, month);
  const groups = [
    ["Hasil bulan ini", [["Pendapatan sewa", s.income], ["Total pengeluaran", s.expense], ["Selisih kas operasional", s.profit], ["Di luar laba", s.other]]],
    ["Posisi uang", [["Saldo awal", s.opening], ["Saldo tunai", s.cash], ["Saldo bank", s.bank], ["Saldo akhir", s.closing]]],
  ];
  const link = (label, type, booking, max, tone = "text-brand-text") => (
    <button key={type} type="button" onClick={() => setAction({ type, booking, max })} className={`${tone} font-semibold mr-3 cursor-pointer`}>{label}</button>
  );
  const late = new Set(getOverdueBookings(bookings).map(({ booking }) => booking.booking_id));
  const bills = bookings
    .map((b) => ({ ...b, ...billing(b, rows, more.extras) }))
    .filter((b) => b.due > 0)
    .map((b) => ({ ...b, urgency: billUrgency(b, late.has(b.booking_id), today()) }))
    .sort((a, b) => a.urgency.rank - b.urgency.rank || a.start_date.localeCompare(b.start_date));
  const receivable = bills.reduce((n, b) => n + b.due, 0);
  const penyewa = (b) => <NamaNik nama={b.customer_name} nik={b.nik_masked} phone={b.phone_number} />;
  const byId = new Map(bookings.map((b) => [b.booking_id, b]));
  const followUps = bookings.flatMap((b) => {
    const cancelled = ["Cancelled", "Rejected"].includes(b.booking_status);
    const { paid, forfeited } = billing(b, rows, more.extras);
    const held = paid - forfeited;
    const deposit = depositHeld(rows.filter((r) => r.booking_id === b.booking_id));
    return [
      cancelled && held > 0 && {
        key: `${b.booking_id}-dp`,
        cells: [b.booking_id, penyewa(b), "Uang booking batal: kembalikan atau hanguskan", formatRupiah(held),
          owner ? <span key="aksi">{link("Kembalikan", "refund", b, held)}{link("Hanguskan", "forfeit", b, held, "text-danger-text")}</span> : "Menunggu Owner"],
      },
      (cancelled || b.booking_status === "Completed") && deposit > 0 && {
        key: `${b.booking_id}-jm`,
        cells: [b.booking_id, penyewa(b), "Jaminan belum dikembalikan", formatRupiah(deposit), link("Kembalikan jaminan", "deposit", b, deposit)],
      },
    ].filter(Boolean);
  });

  return (
    <div className="space-y-5 text-ink">
      <PageHeader title={title}>
        <label className="flex items-center gap-2 text-xs text-ink-muted">
          {["bills", "books"].includes(section) && "Bulan untuk Excel"}
          <input type="month" aria-label="Bulan" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} className={FIELD.replace("w-full", "w-auto")} />
        </label>
        {canExport && <button onClick={() => exportFinance({ ...more, role, rows, bookings, month, units, businessName: business.business_name }, showToast)} className={BUTTON}>Export Excel</button>}
        {canExport && <SheetButton />}
      </PageHeader>
      {!salary && ["finance", "books"].includes(section) && <p className="text-sm text-ink-muted">Semua angka di halaman ini belum termasuk gaji, jadi laba dan saldo tampak lebih besar daripada sebenarnya.</p>}
      {section === "finance" && (
        <>
          {groups.map(([name, cards]) => (
            <div key={name} className="space-y-2">
              <h2 className="text-sm font-bold text-ink-muted">{name}</h2>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                {cards.map(([label, value]) => <Stat key={label} label={label} value={formatRupiah(value)} tone={value < 0 ? "text-danger-text" : "text-brand-text"} />)}
              </div>
            </div>
          ))}
          <FinanceCharts rows={rows} month={month} />
        </>
      )}
      {section === "books" && <BookReport rows={rows} bookings={bookings} extras={more.extras} owner={owner} salary={salary} showToast={showToast} />}
      {section === "transactions" && (
        <>
          <Card title="Catat transaksi">
            <form onSubmit={submit} className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
              <Field label="Tanggal"><input type="date" required value={form.trx_date} onChange={set("trx_date")} className={FIELD} /></Field>
              <Field label="Kategori">
                <select value={form.category} onChange={set("category")} className={FIELD}>
                  {[...new Set(categories)].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label={BOOKING_REQUIRED.includes(form.category) ? "Kode booking (wajib)" : "Kode booking"}>
                <select value={form.booking_id} onChange={set("booking_id")} required={BOOKING_REQUIRED.includes(form.category)} className={FIELD}>
                  <option value="">Tanpa booking</option>
                  {bookings.map((b) => <option key={b.booking_id} value={b.booking_id}>{b.booking_id} · {b.customer_name}</option>)}
                </select>
              </Field>
              {!NON_CASH.includes(form.category) && (
                <Field label="Metode">
                  <select value={form.method} onChange={set("method")} className={FIELD}>
                    <option>Transfer</option>
                    <option>Tunai</option>
                  </select>
                </Field>
              )}
              <Field label="Jumlah (Rp)"><input type="number" min="1" required value={form.amount} onChange={set("amount")} className={FIELD} /></Field>
              {EXPENSES.includes(form.category) && (
                <Field label="Untuk kendaraan (opsional)">
                  <select value={form.plate} onChange={set("plate")} className={FIELD}>
                    <option value="">Umum</option>
                    {units.flatMap((u) => u.vehicles || []).map((v) => <option key={v.plate}>{v.plate}</option>)}
                  </select>
                </Field>
              )}
              <Field label="Keterangan"><input required={["Lain-lain", "Uang Muka Hangus", ...REFUNDS].includes(form.category)} value={form.description} onChange={set("description")} className={FIELD} /></Field>
              <div className="sm:col-span-2 xl:col-span-3 flex justify-end"><button disabled={saving} className={BUTTON}>Simpan transaksi</button></div>
            </form>
          </Card>
          <Table
            title="Buku Transaksi"
            head={["Tanggal", "Kategori", "Booking", "Penyewa", "Keterangan", "Metode", "Jumlah", "Diinput oleh", ""]}
            rows={sortTransactionsNewestFirst(rows.filter((r) => r.trx_date.startsWith(month))).map((r) => ({
              key: r.id,
              muted: Boolean(r.cancel_reason),
              cells: [r.trx_date, r.category, r.booking_id || "-", byId.has(r.booking_id) ? penyewa(byId.get(r.booking_id)) : "-", r.cancel_reason ? `Batal oleh ${r.cancelled_by || "-"}: ${r.cancel_reason}` : r.description, r.method, formatRupiah(r.amount), r.created_by, !r.cancel_reason && <button onClick={() => cancel(r.id)} className="text-danger-text cursor-pointer">Batalkan</button>],
            }))}
          />
        </>
      )}
      {section === "bills" && (
        <>
          {followUps.length > 0 && <Table title="Perlu Ditindaklanjuti" head={["Booking", "Penyewa", "Masalah", "Jumlah", "Tindakan"]} rows={followUps} />}
          <Table
            title="Tagihan Belum Lunas"
            description={owner ? `Semua periode. Total piutang ${formatRupiah(receivable)}.` : "Semua periode."}
            head={["Booking", "Penyewa", "Keadaan", "Total", "Dibayar", "Sisa", "Tindakan"]}
            rows={bills.map((b) => ({ key: b.booking_id, cells: [b.booking_id, penyewa(b), b.urgency.label, formatRupiah(b.total), formatRupiah(b.paid), formatRupiah(b.due), link("Catat pembayaran", "pay", b, b.due)] }))}
          />
        </>
      )}
      {section === "bills" && <PartnerSection month={month} owner={owner} showToast={showToast} onChanged={load} />}
      <FinanceExtras section={section} bookings={bookings} rows={rows} extras={more.extras} payroll={more.payroll} month={month} send={send} owner={owner} />
      {action && <BillActions action={action} saving={saving} onClose={() => setAction(null)} onSubmit={(body) => send(body, () => setAction(null))} />}
      {section === "finance" && <Table title="Rincian Pengeluaran" head={["Kategori", "Jumlah"]} rows={EXPENSES.filter((c) => s.expenses[c]).map((c) => ({ key: c, cells: [c, formatRupiah(s.expenses[c])] }))} />}
    </div>
  );
}