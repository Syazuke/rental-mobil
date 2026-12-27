"use client";

import { useState } from "react";
import { formatRupiah } from "@/lib/utils/format";
import { billing, payTotal } from "@/lib/domain/finance";
import { Table } from "./FinanceTab";

const FIELD = "bg-elevated border border-line rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink-subtle min-w-0";
const BUTTON = "bg-brand hover:bg-brand-hover text-brand-fg font-bold rounded-lg px-4 py-2 text-sm cursor-pointer";
const EXTRA = { booking_id: "", extra: "", partner_cost: "", note: "" };
const PAY = { name: "", salary: "", allowance: "", bonus: "", deduction: "" };

export default function FinanceExtras({ section, bookings, rows, extras, payroll, month, send }) {
  const [extra, setExtra] = useState(EXTRA);
  const [pay, setPay] = useState(PAY);

  function pick(id) {
    const old = extras.find((e) => e.booking_id === id);
    setExtra(old ? { ...old } : { ...EXTRA, booking_id: id });
  }

  const number = (state, set, key, label) => (
    <input type="number" min="0" placeholder={label} value={state[key]} onChange={(e) => set({ ...state, [key]: e.target.value })} className={FIELD} />
  );
  const partners = bookings.map((b) => ({ ...b, ...billing(b, rows, extras) })).filter((b) => b.partnerCost > 0 || b.extra > 0);

  return (
    <>
      {section === "bills" && (
        <>
      <form onSubmit={(e) => { e.preventDefault(); send({ action: "extra", ...extra }, () => setExtra(EXTRA)); }} className="bg-surface border border-line rounded-2xl p-4 grid sm:grid-cols-2 xl:grid-cols-5 gap-3">
        <select required value={extra.booking_id} onChange={(e) => pick(e.target.value)} className={FIELD}>
          <option value="">Booking untuk denda / rekanan</option>
          {bookings.map((b) => <option key={b.booking_id} value={b.booking_id}>{b.booking_id} · {b.customer_name}</option>)}
        </select>
        {number(extra, setExtra, "extra", "Total denda / tambahan")}
        {number(extra, setExtra, "partner_cost", "Tarif rekanan")}
        <input placeholder="Catatan" value={extra.note} onChange={(e) => setExtra({ ...extra, note: e.target.value })} className={FIELD} />
        <button className={BUTTON}>Simpan tambahan</button>
      </form>
      <Table
        title="Denda, Tambahan, dan Utang Rekanan"
        head={["Booking", "Penyewa", "Denda / Tambahan", "Tarif Rekanan", "Utang Rekanan", "Catatan"]}
        rows={partners.map((b) => ({ key: b.booking_id, cells: [b.booking_id, b.customer_name, formatRupiah(b.extra), formatRupiah(b.partnerCost), formatRupiah(b.owed), b.note] }))}
      />
        </>
      )}
      {section === "payroll" && (
        <>
      <form onSubmit={(e) => { e.preventDefault(); send({ action: "payroll", period: month, ...pay }, () => setPay(PAY)); }} className="bg-surface border border-line rounded-2xl p-4 grid sm:grid-cols-2 xl:grid-cols-6 gap-3">
        <input required placeholder="Nama karyawan" value={pay.name} onChange={(e) => setPay({ ...pay, name: e.target.value })} className={FIELD} />
        {number(pay, setPay, "salary", "Gaji")}
        {number(pay, setPay, "allowance", "Tunjangan")}
        {number(pay, setPay, "bonus", "Bonus")}
        {number(pay, setPay, "deduction", "Potongan")}
        <button className={BUTTON}>Tambah gaji</button>
      </form>
      <Table
        title="Penggajian"
        head={["Nama", "Total", "Status", "Bayar hari ini"]}
        rows={payroll.filter((p) => p.period === month).map((p) => {
          const paid = rows.some((r) => r.id === p.trx_id && !r.cancel_reason);
          return {
            key: p.id,
            cells: [p.name, formatRupiah(payTotal(p)), paid ? "Dibayar" : "Menunggu", !paid && ["Tunai", "Transfer"].map((method) => (
              <button key={method} type="button" onClick={() => send({ action: "pay", id: p.id, method })} className="text-brand-text mr-3 cursor-pointer">{method}</button>
            ))],
          };
        })}
      />
        </>
      )}
    </>
  );
}
