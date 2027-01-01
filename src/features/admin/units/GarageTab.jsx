"use client";

import { useState } from "react";
import { useRental } from "@/context/RentalContext";
import { api } from "@/lib/utils/api";
import { FIELD, PageHeader } from "../components/ui";

const EMPTY = { plate: "", unit_id: "", ownership: "Milik", chassis: "", engine_no: "", color: "", year: "", stnk_name: "", tax_due: "", stnk_expiry: "", note: "", maintenance: false };
const FIELDS = [["chassis", "No. rangka"], ["engine_no", "No. mesin"], ["color", "Warna"], ["year", "Tahun", "number"], ["stnk_name", "Nama di STNK"], ["tax_due", "Jatuh tempo pajak", "date"], ["stnk_expiry", "STNK berlaku sampai", "date"], ["note", "Catatan"]];

export default function GarageTab() {
  const { units, reload, showToast } = useRental();
  const [form, setForm] = useState(EMPTY);
  const [isNew, setIsNew] = useState(true);
  const [search, setSearch] = useState("");
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const soon = new Date(Date.now() + 30 * 86400000).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const cars = units.flatMap((u) => (u.vehicles || []).map((v) => ({ ...v, name: u.unit_name })));
  const shown = cars.filter((v) => `${v.name} ${v.plate} ${v.color || ""} ${v.chassis || ""}`.toLowerCase().includes(search.toLowerCase()));

  const close = () => { setForm(EMPTY); setIsNew(true); };

  async function submit(e) {
    e.preventDefault();
    try {
      await api("/api/admin/vehicles", "POST", { ...form, isNew });
      await reload();
      showToast("Data kendaraan tersimpan.");
      close();
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Data kendaraan" />
      <form onSubmit={submit} className="bg-surface border border-line rounded-2xl p-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-3 text-xs text-ink-muted">
        <label className="grid gap-1">Plat nomor<input required disabled={!isNew} value={form.plate} onChange={set("plate")} className={FIELD} /></label>
        <label className="grid gap-1">Model unit<select required value={form.unit_id} onChange={set("unit_id")} className={FIELD}><option value="">Pilih</option>{units.map((u) => <option key={u.unit_id} value={u.unit_id}>{u.unit_name}</option>)}</select></label>
        <label className="grid gap-1">Kepemilikan<select value={form.ownership} onChange={set("ownership")} className={FIELD}><option>Milik</option><option>Titipan</option><option>Rekanan</option></select></label>
        {FIELDS.map(([key, label, type]) => <label key={key} className="grid gap-1">{label}<input type={type || "text"} value={form[key]} onChange={set(key)} className={FIELD} /></label>)}
        <label className="flex gap-2 items-center"><input type="checkbox" checked={form.maintenance} onChange={(e) => setForm({ ...form, maintenance: e.target.checked })} />Sedang di bengkel</label>
        <div className="flex gap-2 items-end">
          <button className="bg-brand text-brand-fg font-bold rounded-lg px-4 py-2 text-sm cursor-pointer">{isNew ? "Tambah" : "Simpan"}</button>
          {!isNew && <button type="button" onClick={close} className="border border-line rounded-lg px-4 py-2 text-sm cursor-pointer">Batal</button>}
        </div>
      </form>
      <input placeholder="Cari plat, model, warna, atau no. rangka" value={search} onChange={(e) => setSearch(e.target.value)} className={`${FIELD} w-full`} />
      <div className="overflow-x-auto bg-surface border border-line rounded-2xl">
        <table className="w-full text-xs text-left [&_th]:p-2 [&_td]:p-2 [&_tr]:border-b [&_tr]:border-line">
          <thead><tr><th>Kendaraan</th><th>Warna / Tahun</th><th>No. rangka / mesin</th><th>STNK</th><th>Pajak</th><th /></tr></thead>
          <tbody>
            {shown.map((v) => (
              <tr key={v.plate}>
                <td><b>{v.name}</b><br />{v.plate} · {v.ownership}{Number(v.maintenance) ? <b className="text-danger-text"> · Di bengkel</b> : null}</td>
                <td>{v.color || "-"} / {v.year || "-"}</td>
                <td>{v.chassis || "-"}<br />{v.engine_no || "-"}</td>
                <td>{v.stnk_name || "-"}<br />{v.stnk_expiry || "-"}</td>
                <td className={v.tax_due && v.tax_due <= soon ? "text-danger-text font-bold" : ""}>{v.tax_due || "-"}</td>
                <td><button type="button" onClick={() => { setForm(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, v[k] ?? ""]))); setForm((f) => ({ ...f, maintenance: Boolean(Number(v.maintenance)) })); setIsNew(false); }} className="underline cursor-pointer">Ubah</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-4 text-sm text-ink-muted">Belum ada kendaraan.</p>}
      </div>
    </div>
  );
}
