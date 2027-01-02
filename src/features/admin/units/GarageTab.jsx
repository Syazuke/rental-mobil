"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { useRental } from "@/context/RentalContext";
import { api } from "@/lib/utils/api";
import { BUTTON, FIELD, PageHeader } from "../components/ui";

const EMPTY = { plate: "", unit_id: "", ownership: "Milik", chassis: "", engine_no: "", color: "", year: "", stnk_name: "", tax_due: "", stnk_expiry: "", note: "", maintenance: false };
const FIELDS = [["year", "Tahun", "number"], ["color", "Warna"], ["chassis", "No. rangka"]];

export default function GarageTab() {
  const { units, getCategoryName, reload, showToast } = useRental();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [isNew, setIsNew] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const cars = units.flatMap((u) => (u.vehicles || []).map((v) => ({ ...v, name: u.unit_name, type: getCategoryName(u.category_id) })));
  const shown = cars.filter((v) => `${v.name} ${v.plate} ${v.color || ""} ${v.chassis || ""}`.toLowerCase().includes(search.toLowerCase()));

  function close() {
    setOpen(false);
    setForm(EMPTY);
    setIsNew(true);
  }

  useEffect(() => {
    if (!open) return;
    const handleKey = (event) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  function openNew() {
    setForm(EMPTY);
    setIsNew(true);
    setOpen(true);
  }

  function openEdit(vehicle) {
    setForm({
      ...Object.fromEntries(Object.keys(EMPTY).map((key) => [key, vehicle[key] ?? ""])),
      maintenance: Boolean(Number(vehicle.maintenance)),
    });
    setIsNew(false);
    setOpen(true);
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/admin/vehicles", "POST", { ...form, isNew });
      await reload();
      showToast("Data kendaraan tersimpan.");
      close();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Data kendaraan">
        <button
          type="button"
          onClick={openNew}
          className={`${BUTTON} inline-flex items-center gap-1.5 transition-transform active:scale-95`}
        >
          <Plus className="w-4 h-4" />
          Tambah kendaraan
        </button>
      </PageHeader>
      <input placeholder="Cari plat, merk, warna, atau no. rangka" value={search} onChange={(e) => setSearch(e.target.value)} className={`${FIELD} w-full`} />
      <div className="overflow-x-auto bg-surface border border-line rounded-2xl">
        <table className="w-full text-sm text-left [&_th]:p-2 [&_td]:p-2 [&_tr]:border-b [&_tr]:border-line">
          <thead><tr><th>Plat</th><th>Merk/Type</th><th>Jenis/Model</th><th>Tahun</th><th>Warna</th><th>No. rangka</th><th /></tr></thead>
          <tbody>
            {shown.map((v) => (
              <tr key={v.plate}>
                <td><b>{v.plate}</b><br />{v.ownership}{Number(v.maintenance) ? <b className="text-danger-text"> · Di bengkel</b> : null}</td>
                <td>{v.name}</td>
                <td>{v.type || "-"}</td>
                <td>{v.year || "-"}</td>
                <td>{v.color || "-"}</td>
                <td>{v.chassis || "-"}</td>
                <td><button type="button" onClick={() => openEdit(v)} className="underline cursor-pointer transition-colors hover:text-brand-text">Ubah</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-4 text-sm text-ink-muted">Belum ada kendaraan.</p>}
      </div>

      {open && (
        <div
          className="admin-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="vehicle-modal-title"
            className="admin-modal-panel bg-surface border border-line rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="sticky top-0 z-10 bg-surface border-b border-line-subtle px-6 py-4 flex items-center justify-between rounded-t-3xl">
              <div>
                <h3 id="vehicle-modal-title" className="font-bold text-lg text-ink">
                  {isNew ? "Tambah Kendaraan" : "Ubah Data Kendaraan"}
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  {isNew ? "Lengkapi data kendaraan baru." : `${form.plate} · ${form.ownership}`}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Tutup formulir kendaraan"
                className="w-9 h-9 rounded-full bg-elevated hover:bg-hover flex items-center justify-center text-ink-muted cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={submit} className="p-6 grid sm:grid-cols-2 gap-4 text-sm text-ink-muted">
              <label className="grid gap-1">Plat nomor<input required disabled={!isNew} value={form.plate} onChange={set("plate")} className={`${FIELD} disabled:opacity-60`} /></label>
              <label className="grid gap-1">Merk/Type<select required value={form.unit_id} onChange={set("unit_id")} className={FIELD}><option value="">Pilih</option>{units.map((u) => <option key={u.unit_id} value={u.unit_id}>{u.unit_name}</option>)}</select></label>
              <label className="grid gap-1">Jenis/Model<input readOnly value={form.unit_id ? getCategoryName(units.find((u) => u.unit_id === form.unit_id)?.category_id) : ""} className={`${FIELD} opacity-60`} /></label>
              {FIELDS.map(([key, label, type]) => <label key={key} className="grid gap-1">{label}<input type={type || "text"} value={form[key]} onChange={set(key)} className={FIELD} /></label>)}
              <label className="grid gap-1">Kepemilikan<select value={form.ownership} onChange={set("ownership")} className={FIELD}><option>Milik</option><option>Titipan</option><option>Rekanan</option></select></label>
              <label className="flex gap-2 items-center sm:col-span-2"><input type="checkbox" checked={form.maintenance} onChange={(e) => setForm({ ...form, maintenance: e.target.checked })} />Sedang di bengkel</label>
              <div className="sm:col-span-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                <button type="button" onClick={close} className="border border-line rounded-lg px-4 py-2 text-sm cursor-pointer hover:bg-hover transition-colors">Batal</button>
                <button disabled={saving} className={`${BUTTON} disabled:opacity-50`}>{saving ? "Menyimpan..." : "Simpan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
