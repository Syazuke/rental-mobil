"use client";

import { useState } from "react";
import { useRental } from "@/context/RentalContext";
import { unitProfit, depreciation, plateKey } from "@/lib/domain/asset";
import { api } from "@/lib/utils/api";
import { formatRupiah as rp, todayISO } from "@/lib/utils/format";
import { Card, Field, FIELD, BUTTON, Table } from "../components/ui";

const EMPTY = { plate: "", source: "lama", start_date: "", cost: "", residual: "0", months: "60", financed: "0" };

export default function AssetsSection({ data, bookings, month, reload, showToast }) {
  const { units } = useRental();
  const [form, setForm] = useState({ ...EMPTY, start_date: todayISO() });
  const [saving, setSaving] = useState(false);
  const plates = units.flatMap((u) => (u.vehicles || []).filter((v) => v.ownership !== "Rekanan").map((v) => v.plate));
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function send(body, message, done) {
    setSaving(true);
    try {
      await api("/api/admin/finance", "POST", body);
      await reload();
      done?.();
      showToast(message);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setSaving(false);
    }
  }

  const input = (key, label, props = { type: "number", min: "0" }) => <Field label={label}><input {...props} required value={form[key]} onChange={set(key)} className={FIELD} /></Field>;

  const reset = () => setForm({ ...EMPTY, start_date: todayISO() });
  const remove = (a) => window.confirm(`Hapus aset ${a.plate}? Penyusutannya ikut hilang dari laporan.`) && send({ action: "asset_delete", id: a.id }, "Aset dihapus.");

  return (
    <>
      <Table
        title="Untung bersih per kendaraan (bulan ini)"
        head={["Plat", "Pendapatan", "Biaya", "Penyusutan", "Untung bersih"]}
        rows={unitProfit({ rows: data.rows, bookings, extras: data.extras, assets: data.assets, month }).map((u) => ({ key: u.plate, cells: [u.plate, rp(u.income), rp(u.cost), rp(u.depreciation), rp(u.profit)] }))}
      />
      <Card title="Tambah aset kendaraan">
        <form onSubmit={(e) => { e.preventDefault(); send({ ...form, action: "asset" }, "Data aset tersimpan.", reset); }} className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          <Field label="Kendaraan">
            <select required value={form.plate} onChange={set("plate")} className={FIELD}>
              <option value="">Pilih plat</option>
              {plates.filter((p) => !data.assets.some((a) => plateKey(a.plate) === plateKey(p))).map((p) => <option key={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="Jenis">
            <select value={form.source} onChange={set("source")} className={FIELD}>
              <option value="lama">Sudah dimiliki sebelum sistem</option>
              <option value="baru">Baru dibeli</option>
            </select>
          </Field>
          {input("start_date", "Mulai disusutkan", { type: "date" })}
          {input("cost", form.source === "lama" ? "Nilai saat ini (Rp)" : "Harga beli (Rp)")}
          {input("residual", "Perkiraan nilai jual akhir (Rp)")}
          {input("months", "Sisa umur pakai (bulan)", { type: "number", min: "1", max: "240" })}
          {form.source === "baru" && input("financed", "Bagian yang dicicil (Rp)")}
          {form.source === "baru" && <p className="sm:col-span-2 text-sm text-ink-muted">Uang yang dibayar sendiri (DP atau tunai) dicatat di transaksi dengan kategori Beli Kendaraan.</p>}
          <div className="sm:col-span-2 xl:col-span-3 flex justify-end"><button disabled={saving} className={BUTTON}>Simpan aset</button></div>
        </form>
      </Card>
      <Table
        title="Aset kendaraan"
        head={["Plat", "Mulai", "Nilai", "Susut bulan ini", ""]}
        rows={data.assets.map((a) => ({ key: a.id, cells: [a.plate, a.start_date, rp(a.cost), rp(depreciation(a, month)), <button key="x" type="button" disabled={saving} onClick={() => remove(a)} className="text-danger-text underline cursor-pointer">Hapus</button>] }))}
      />
    </>
  );
}
