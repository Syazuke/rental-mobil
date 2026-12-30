"use client";

import { useState } from "react";
import { formatRupiah, todayISO } from "@/lib/utils/format";
import { BUTTON, FIELD, Field } from "../components/ui";

export const ACTIONS = {
  pay: { title: "Catat pembayaran" },
  refund: { title: "Kembalikan uang booking", category: "Pengembalian DP", reason: true },
  forfeit: { title: "Hanguskan uang booking", category: "Uang Muka Hangus", reason: true, noCash: true },
  deposit: { title: "Kembalikan jaminan", category: "Jaminan Dikembalikan" },
};

export default function BillActions({ action, saving, onSubmit, onClose }) {
  const { type, booking, max } = action;
  const { title, category, reason, noCash } = ACTIONS[type];
  const [amount, setAmount] = useState(String(max));
  const [method, setMethod] = useState("Transfer");
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");

  function submit(e) {
    e.preventDefault();
    const value = Number(amount);
    if (!window.confirm(`${title} ${formatRupiah(value)} untuk ${booking.booking_id} (${booking.customer_name})?`)) return;
    onSubmit({
      trx_date: date,
      category: category || (value >= max ? "Pelunasan" : "DP"),
      booking_id: booking.booking_id,
      method,
      amount: value,
      description: note.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-3" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-label={title} className="bg-surface border border-line rounded-2xl p-4 sm:p-5 w-full max-w-md grid gap-3 max-h-full overflow-y-auto">
        <div>
          <h2 className="font-bold text-ink">{title}</h2>
          <p className="text-xs text-ink-muted">{booking.booking_id} · {booking.customer_name} · maksimal {formatRupiah(max)}</p>
        </div>
        <Field label="Jumlah (Rp)"><input type="number" min="1" max={max} required autoFocus value={amount} onChange={(e) => setAmount(e.target.value)} className={FIELD} /></Field>
        {!noCash && (
          <Field label="Akun kas">
            <select value={method} onChange={(e) => setMethod(e.target.value)} className={FIELD}>
              <option value="Transfer">Bank (Transfer)</option>
              <option value="Tunai">Kas Tunai</option>
            </select>
          </Field>
        )}
        <Field label="Tanggal"><input type="date" required max={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} className={FIELD} /></Field>
        <Field label={reason ? "Alasan" : "Keterangan (opsional)"}><input required={reason} value={note} onChange={(e) => setNote(e.target.value)} className={FIELD} /></Field>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-ink-muted cursor-pointer">Tutup</button>
          <button disabled={saving} className={BUTTON}>Simpan</button>
        </div>
      </form>
    </div>
  );
}
