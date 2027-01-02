"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/utils/api";
import { formatRupiah as rp, todayISO } from "@/lib/utils/format";
import { BUTTON, FIELD, Card, Field, Table, shortDate } from "../components/ui";

const URL = "/api/admin/closing";

export default function Closing({ owner, salary, showToast }) {
  const [data, setData] = useState({ counts: [], periods: [] });
  const [form, setForm] = useState({ date: todayISO(), counted: "", note: "" });
  const [period, setPeriod] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => api(URL).then(setData).catch((e) => showToast(e.message, "error")), [showToast]);
  useEffect(() => { load(); }, []);

  async function send(body, message) {
    setSaving(true);
    try {
      await api(URL, "POST", body);
      await load();
      showToast(message);
      return true;
    } catch (e) {
      showToast(e.message, "error");
      return false;
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Card title="Tutup Kas Harian" description="Hitung uang tunai di laci, lalu masukkan jumlahnya.">
        <form onSubmit={async (e) => { e.preventDefault(); if (await send({ action: "count", ...form }, "Kas ditutup.")) setForm({ ...form, counted: "", note: "" }); }} className="grid sm:grid-cols-[1fr_1fr_2fr_auto] gap-3 sm:items-end">
          <Field label="Tanggal"><input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={FIELD} /></Field>
          <Field label="Uang di laci (Rp)"><input type="number" min="0" required value={form.counted} onChange={(e) => setForm({ ...form, counted: e.target.value })} className={FIELD} /></Field>
          <Field label="Catatan"><input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={FIELD} /></Field>
          <button disabled={saving} className={BUTTON}>Tutup kas</button>
        </form>
      </Card>
      <Table
        title="Riwayat Tutup Kas"
        head={["Tanggal", "Dihitung", ...(salary ? ["Menurut sistem", "Selisih"] : []), "Oleh", "Catatan"]}
        rows={data.counts.map((c) => ({ key: c.count_date, cells: [c.count_date, rp(c.counted), ...(salary ? [rp(c.expected), `${rp(c.counted - c.expected)}${Number(c.now) !== Number(c.expected) ? " (catatan berubah setelah ditutup)" : ""}`] : []), c.counted_by, c.note] }))}
      />
      {owner && (
        <div className="bg-surface border border-line rounded-2xl p-4 flex flex-wrap items-center gap-2 text-sm">
          <h2 className="font-bold w-full">Tutup Buku Bulanan</h2>
          <input type="month" aria-label="Bulan yang ditutup" value={period} onChange={(e) => setPeriod(e.target.value)} className={FIELD.replace("w-full", "w-auto")} />
          <button disabled={saving} className={BUTTON} onClick={() => period && window.confirm(`Tutup buku ${period} dan semua bulan sebelumnya?`) && send({ action: "close", period }, "Buku ditutup.")}>Tutup buku</button>
          {data.periods.map((p) => (
            <span key={p.period} className="w-full">
              {p.period} ditutup oleh {p.closed_by}{" "}
              <button disabled={saving} className="text-danger-text cursor-pointer disabled:opacity-50" onClick={() => { const reason = window.prompt(`Buku ${p.period} dan semua bulan sesudahnya akan dibuka. Alasan:`); if (reason?.trim()) send({ action: "open", period: p.period, reason }, "Buku dibuka."); }}>Buka lagi</button>
            </span>
          ))}
        </div>
      )}
    </>
  );
}
