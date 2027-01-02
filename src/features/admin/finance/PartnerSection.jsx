"use client";

import { useCallback, useEffect, useState } from "react";
import { useRental } from "@/context/RentalContext";
import { api } from "@/lib/utils/api";
import { formatRupiah } from "@/lib/utils/format";
import { PARTNER_CUT } from "@/lib/domain/rekan";
import { BUTTON, Card, Field, FIELD, Table } from "../components/ui";

const URL = "/api/admin/rekan";
const EMPTY = { partner_name: "", phone_number: "", plate_number: "", start_date: "", start_time: "08:00", end_date: "", end_time: "08:00", partner_cut: PARTNER_CUT };
const MONEY = ["Harga/Hari", "Potongan", "Bagian Rekan", "Bagian Kita", "Sudah Dibayar", "Sudah Diterima", "Sisa"];

export default function PartnerSection({ month, owner, showToast, onChanged }) {
  const { units, reload } = useRental();
  const [data, setData] = useState({ borrowed: [], lent: [] });
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [lib, setLib] = useState(null);

  const load = useCallback(
    () => api(`${URL}?month=${month}`).then(setData).catch((e) => showToast(e.message, "error")),
    [month, showToast],
  );
  useEffect(() => { load(); }, [month]);
  useEffect(() => { import("@/lib/domain/rekanExport").then(setLib); }, []);

  async function send(body, message) {
    setSaving(true);
    try {
      await api(URL, "POST", body);
      await load();
      await reload();
      await onChanged?.();
      setForm(EMPTY);
      showToast(message);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setSaving(false);
    }
  }

  function fillName(row) {
    const name = window.prompt("Nama rekan:", row.partner_name);
    if (!name?.trim()) return;
    const cut = window.prompt("Potongan per hari (Rp):", row.cut);
    if (cut === null) return;
    send({ action: "name", booking_id: row.booking_id, partner_name: name, partner_cut: Number(cut) }, "Data rekan disimpan.");
  }

  const plates = units.flatMap((u) => (u.vehicles || []).filter((v) => v.ownership !== "Rekanan").map((v) => ({ plate: v.plate, unit: u.unit_name })));
  const field = (key, label, props) => (
    <Field label={label}><input {...props} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={FIELD} /></Field>
  );

  return (
    <>
      <Card title="Pinjamkan mobil ke rekan">
        <form onSubmit={(e) => { e.preventDefault(); send(form, "Mobil dicatat sebagai dipinjamkan."); }} className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {field("partner_name", "Nama rekan", { required: true, maxLength: 100 })}
          {field("phone_number", "HP rekan", { maxLength: 20 })}
          <Field label="Mobil (plat)">
            <select required value={form.plate_number} onChange={(e) => setForm({ ...form, plate_number: e.target.value })} className={FIELD}>
              <option value="">Pilih mobil</option>
              {plates.map((p) => <option key={p.plate} value={p.plate}>{p.unit} · {p.plate}</option>)}
            </select>
          </Field>
          {field("partner_cut", "Potongan per hari (Rp)", { type: "number", min: 0, required: true })}
          {field("start_date", "Tanggal mulai", { type: "date", required: true })}
          {field("start_time", "Jam mulai", { type: "time", required: true })}
          {field("end_date", "Tanggal kembali", { type: "date", required: true })}
          {field("end_time", "Jam kembali", { type: "time", required: true })}
          <div className="sm:col-span-2 xl:col-span-4 flex justify-end"><button disabled={saving} className={BUTTON}>Simpan pinjaman</button></div>
        </form>
      </Card>
      {lib && Object.entries(lib.REKAN_FILES).map(([kind, info]) => {
        const rows = data[kind];
        const { head, body } = lib.rekanTable(kind, rows, owner);
        const actions = kind === "borrowed";
        return (
          <div key={kind} className="space-y-2">
            <div className="flex justify-end">
              <button type="button" onClick={() => lib.downloadRekan(kind, rows, month, owner)} className={BUTTON}>Unduh Excel: {info.title}</button>
            </div>
            <Table
              title={info.title}
              description={`Pratinjau bulan ${month}.`}
              head={actions ? [...head, ""] : head}
              rows={body.map((row, i) => ({
                key: rows[i].booking_id,
                cells: [
                  ...row.map((value, c) => (MONEY.includes(head[c]) ? formatRupiah(value) : value)),
                  ...(actions ? [<button key="isi" type="button" onClick={() => fillName(rows[i])} className="text-brand-text font-semibold cursor-pointer">{rows[i].partner_name ? "Ubah" : "Isi rekan"}</button>] : []),
                ],
              }))}
            />
          </div>
        );
      })}
    </>
  );
}