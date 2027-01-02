"use client";

import { hasFullAccess } from "@/lib/domain/roles";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/utils/api";
import { Card, Field, FIELD, BUTTON, PageHeader, Stat } from "../components/ui";
import { Badge } from "./CustomerStatus";

const EMPTY = { nik: "", name: "", phone_number: "", level: "bermasalah", reason: "" };

export default function CustomersTab({ role, showToast }) {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const owner = hasFullAccess(role);

  const load = useCallback(() => api("/api/admin/customers").then((d) => setRows(d.rows)).catch((e) => showToast(e.message, "error")), [showToast]);
  useEffect(() => { load(); }, []);

  async function send(body, done) {
    setSaving(true);
    try {
      await api("/api/admin/customers", "POST", body);
      await load();
      done?.();
      showToast("Catatan pelanggan tersimpan.");
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setSaving(false);
    }
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    send(form, () => setForm(EMPTY));
  };
  const lift = (id) => {
    const note = window.prompt("Alasan mencabut catatan ini:");
    if (note?.trim()) send({ resolve_id: id, note });
  };

  const needle = query.trim().toLowerCase();
  const shown = rows.filter((r) => (!filter || r.status === filter) && (!needle || [r.nik, r.name, r.phone].some((v) => String(v).toLowerCase().includes(needle))));
  const count = (status) => rows.filter((r) => r.status === status).length;

  return (
    <div className="space-y-5">
      <PageHeader title="Pelanggan" description="Riwayat penyewa berdasarkan NIK" />
      <div className="grid grid-cols-3 gap-3">
        {[["blacklist", "Blacklist"], ["bermasalah", "Riwayat buruk"], ["lama", "Pelanggan lama"]].map(([id, label]) => (
          <Stat key={id} label={`${label}${filter === id ? " (disaring)" : ""}`} value={count(id)} onClick={() => setFilter(filter === id ? "" : id)} />
        ))}
      </div>

      <Card title="Tambah catatan" description="Kerusakan, keterlambatan, dan tunggakan sudah tercatat otomatis. Isi di sini untuk kejadian lain, misalnya penipuan atau unit digadaikan.">
        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
          <Field label="NIK (16 digit)"><input required inputMode="numeric" pattern="\d{16}" maxLength={16} value={form.nik} onChange={set("nik")} className={FIELD} /></Field>
          <Field label="Nama"><input required maxLength={100} value={form.name} onChange={set("name")} className={FIELD} /></Field>
          <Field label="No. HP"><input inputMode="tel" maxLength={20} value={form.phone_number} onChange={set("phone_number")} className={FIELD} /></Field>
          <Field label="Tingkat">
            <select value={form.level} onChange={set("level")} className={FIELD}>
              <option value="bermasalah">Riwayat buruk (diperingatkan)</option>
              {owner && <option value="blacklist">Blacklist (tidak boleh menyewa)</option>}
            </select>
          </Field>
          <div className="sm:col-span-2"><Field label="Alasan: kejadian apa dan kapan"><textarea required rows={2} maxLength={500} value={form.reason} onChange={set("reason")} className={FIELD} /></Field></div>
          <button disabled={saving} className={`${BUTTON} sm:col-span-2`}>Simpan catatan</button>
        </form>
      </Card>

      <Card title={`Daftar pelanggan (${shown.length})`}>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari NIK, nama, atau nomor HP" aria-label="Cari pelanggan" className={FIELD} />
        <ul className="divide-y divide-line-subtle mt-3">
          {shown.slice(0, 50).map((p) => (
            <li key={p.key} className="py-3 text-xs text-ink-muted space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <b className="text-sm text-ink">{p.name}</b> <Badge status={p.status} />
              </div>
              <div>NIK {p.nik || "belum dicatat"} · {p.phone || "tanpa nomor"} · {p.rentals} kali sewa{p.last && ` · terakhir ${p.last}`}</div>
              {p.issues.map((i) => <div key={i} className="text-danger-text">{i}</div>)}
              {p.flags.map((f) => (
                <div key={f.id} className={`flex flex-wrap items-center gap-2 ${f.resolved_at ? "opacity-60" : "text-danger-text"}`}>
                  <span>{f.level === "blacklist" ? "Blacklist" : "Catatan"}: {f.reason} (oleh {f.created_by}){f.resolved_at && ` · dicabut ${f.resolved_by}: ${f.resolved_note}`}</span>
                  {owner && !f.resolved_at && <button type="button" disabled={saving} onClick={() => lift(f.id)} className="underline font-semibold cursor-pointer">Cabut</button>}
                </div>
              ))}
              {p.nik && !p.nik.includes("*") && <button type="button" onClick={() => { setForm({ ...EMPTY, nik: p.nik, name: p.name, phone_number: p.phone }); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="font-semibold text-brand-text cursor-pointer">Tambah catatan untuk orang ini</button>}
            </li>
          ))}
        </ul>
        {!shown.length && <p className="text-sm text-ink-subtle">Belum ada data.</p>}
        {shown.length > 50 && <p className="text-xs text-ink-muted">Menampilkan 50 pertama. Gunakan pencarian.</p>}
      </Card>
    </div>
  );
}
