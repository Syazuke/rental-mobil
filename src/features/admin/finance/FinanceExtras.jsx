"use client";

import { useState } from "react";
import { formatRupiah } from "@/lib/utils/format";
import { billing, payTotal } from "@/lib/domain/finance";
import { DRIVER_DAY_RATE, driverHonor, driverRecap, paidTripIds } from "@/lib/domain/payroll";
import { BUTTON, FIELD, Card, Field, Table } from "../components/ui";
import NamaNik from "@/features/admin/components/NamaNik";

const EXTRA = { booking_id: "", extra: "", partner_cost: "", note: "" };
const PAY = { name: "", salary: "", allowance: "", bonus: "", deduction: "" };

export default function FinanceExtras({ section, bookings, rows, extras, payroll, month, send, owner }) {
  const [extra, setExtra] = useState(EXTRA);
  const [pay, setPay] = useState(PAY);

  function pick(id) {
    const old = extras.find((e) => e.booking_id === id);
    setExtra(old ? { ...old } : { ...EXTRA, booking_id: id });
  }

  const number = (state, set, key, label) => (
    <Field label={`${label} (Rp)`}><input type="number" min="0" value={state[key]} onChange={(e) => set({ ...state, [key]: e.target.value })} className={FIELD} /></Field>
  );
  const partners = bookings.map((b) => ({ ...b, ...billing(b, rows, extras) })).filter((b) => b.partnerCost > 0 || b.extra > 0);

  return (
    <>
      {section === "bills" && (
        <>
      <Card title="Catat denda atau tarif rekanan">
        <form onSubmit={(e) => { e.preventDefault(); send({ action: "extra", ...extra }, () => setExtra(EXTRA)); }} className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <Field label="Booking">
            <select required value={extra.booking_id} onChange={(e) => pick(e.target.value)} className={FIELD}>
              <option value="">Pilih booking</option>
              {bookings.filter((b) => !["Cancelled", "Rejected"].includes(b.booking_status)).map((b) => <option key={b.booking_id} value={b.booking_id}>{b.booking_id} · {b.customer_name}</option>)}
            </select>
          </Field>
          {number(extra, setExtra, "extra", "Total denda / tambahan")}
          {owner && number(extra, setExtra, "partner_cost", "Tarif rekanan")}
          <Field label="Catatan"><input value={extra.note} onChange={(e) => setExtra({ ...extra, note: e.target.value })} className={FIELD} /></Field>
          <div className="sm:col-span-2 xl:col-span-4 flex justify-end"><button className={BUTTON}>Simpan tambahan</button></div>
        </form>
      </Card>
      <Table
        title="Denda, Tambahan, dan Utang Rekanan"
        description="Semua periode."
        head={["Booking", "Penyewa", "Denda / Tambahan", "Tarif Rekanan", "Utang Rekanan", "Catatan"]}
        rows={partners.map((b) => ({ key: b.booking_id, cells: [b.booking_id, <NamaNik nama={b.customer_name} nik={b.nik_masked} phone={b.phone_number} />, formatRupiah(b.extra), formatRupiah(b.partnerCost), formatRupiah(b.owed), b.note] }))}
      />
        </>
      )}
      {section === "payroll" && (
        <>
      <Card title="Tambah gaji" description="Honor jalan dihitung otomatis dari sewa yang selesai.">
        <form onSubmit={(e) => { e.preventDefault(); send({ action: "payroll", period: month, ...pay }, () => setPay(PAY)); }} className="grid sm:grid-cols-2 xl:grid-cols-5 gap-3">
          <Field label="Nama karyawan / sopir"><input required list="nama-sopir" value={pay.name} onChange={(e) => setPay({ ...pay, name: e.target.value })} className={FIELD} /></Field>
          <datalist id="nama-sopir">{[...new Set(bookings.map((b) => b.driver_name?.trim()).filter(Boolean))].map((n) => <option key={n} value={n} />)}</datalist>
          {number(pay, setPay, "salary", "Gaji pokok")}
          {number(pay, setPay, "allowance", "Tunjangan")}
          {number(pay, setPay, "bonus", "Bonus")}
          {number(pay, setPay, "deduction", "Potongan / kasbon")}
          <div className="sm:col-span-2 xl:col-span-5 flex justify-end"><button className={BUTTON}>Tambah gaji</button></div>
        </form>
      </Card>
      <Table
        title={`Perjalanan Sopir (${formatRupiah(DRIVER_DAY_RATE)}/hari)`}
        head={["Sopir", "Kali jalan", "Hari", "Honor", "Masih jalan"]}
        rows={driverRecap(bookings, month).map((r) => ({ key: r.name, cells: [r.name, r.trips, r.days, formatRupiah(r.pay), r.running] }))}
      />
      <Table
        title="Penggajian"
        head={["Nama", "Gaji pokok", "Tunjangan", "Bonus", "Potongan", "Honor jalan", "Total", "Diinput oleh", "Status"]}
        rows={payroll.filter((p) => p.period === month).map((p) => {
          const paid = Boolean(p.paid);
          const honor = paid ? { days: p.driver_days, pay: p.driver_pay } : driverHonor(bookings, paidTripIds(payroll, (x) => x.paid), p.name, p.period);
          return {
            key: p.id,
            cells: [p.name, formatRupiah(p.salary), formatRupiah(p.allowance), formatRupiah(p.bonus), formatRupiah(p.deduction), `${formatRupiah(honor.pay)} (${honor.days} hari)`, formatRupiah(payTotal({ ...p, driver_pay: honor.pay })), p.input_by || "-",
              paid ? `Dibayar oleh ${p.paid_by}` : (
                <span key="aksi">
                  {owner ? ["Tunai", "Transfer"].map((method) => (
                    <button key={method} type="button" onClick={() => window.confirm(`Bayar gaji ${p.name} lewat ${method}?`) && send({ action: "pay", id: p.id, method })} className="text-brand-text mr-3 cursor-pointer">Bayar {method}</button>
                  )) : <span className="mr-3">Menunggu Owner</span>}
                  <button type="button" onClick={() => window.confirm(`Hapus data gaji ${p.name}?`) && send({ action: "payroll_delete", id: p.id })} className="text-danger-text cursor-pointer">Hapus</button>
                </span>
              )],
          };
        })}
      />
        </>
      )}
    </>
  );
}
