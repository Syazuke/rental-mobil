"use client";

import { useState } from "react";
import { useRental } from "@/context/RentalContext";
import { api } from "@/lib/utils/api";
import { formatRupiah, todayISO } from "@/lib/utils/format";
import { FIELD, BUTTON } from "../components/ui";

export default function PaymentBox({ booking }) {
  const { reload, showToast } = useRental();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Tunai");
  const [busy, setBusy] = useState(false);
  const cancelled = ["Cancelled", "Rejected"].includes(booking.booking_status);
  const held = Number(booking.paid) - Number(booking.forfeited || 0);
  const pending = booking.booking_status === "Pending";
  const total = Number(pending ? booking.estimated_price : booking.total) || 0;
  const due = cancelled ? 0 : Math.max(0, total - (Number(booking.paid) || 0));

  async function submit(e) {
    e.preventDefault();
    const value = Number(amount || due);
    if (!window.confirm(`Catat pembayaran ${formatRupiah(value)} (${method}) dari ${booking.customer_name}?`)) return;
    setBusy(true);
    try {
      const body = { trx_date: todayISO(), category: due > 0 && value >= due ? "Pelunasan" : "DP", booking_id: booking.booking_id, method, amount: value, description: "" };
      try {
        await api("/api/admin/finance", "POST", body);
      } catch (err) {
        if (!err.message.startsWith("Transaksi sama") || !window.confirm("Pembayaran dengan jumlah sama baru saja dicatat. Catat lagi sebagai pembayaran kedua?")) throw err;
        await api("/api/admin/finance", "POST", { ...body, description: `Pembayaran kedua ${new Date().toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta" })}` });
      }
      await reload();
      setAmount("");
      showToast("Pembayaran tercatat.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="p-4 rounded-2xl border border-line space-y-3 text-sm">
      <h4 className="font-bold text-ink">Pembayaran</h4>
      <div className="grid grid-cols-3 gap-2">
        {[["Tagihan", total], ["Dibayar", booking.paid], ["Sisa", due]].map(([label, value]) => (
          <div key={label} className="bg-elevated rounded-xl p-2.5 border border-line">
            <div className="text-xs text-ink-muted">{label}</div>
            <div className={`font-extrabold ${label === "Sisa" && value > 0 ? "text-danger-text" : "text-ink"}`}>{formatRupiah(value)}</div>
          </div>
        ))}
      </div>
      {cancelled && held > 0 && <p className="text-danger-text text-xs">Uang {formatRupiah(held)} masih ditahan. Owner memutuskan di menu Tagihan &amp; Rekanan: Kembalikan atau Hanguskan.</p>}
      {!cancelled && !total && <p className="text-danger-text text-xs">Harga sewa belum diisi.</p>}
      {!cancelled && due > 0 && (
        <form onSubmit={submit} className="grid grid-cols-2 sm:grid-cols-[1fr_auto_auto] gap-2">
          <input type="number" min="1" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`${due} (lunas)`} aria-label="Jumlah bayar" className={`${FIELD} col-span-2 sm:col-span-1`} />
          <select value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Metode" className={FIELD}><option>Tunai</option><option>Transfer</option></select>
          <button disabled={busy} className={BUTTON}>Catat bayar</button>
        </form>
      )}
    </div>
  );
}
