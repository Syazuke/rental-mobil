"use client";

import { hasFullAccess } from "@/lib/domain/roles";
import { useEffect, useState } from "react";
import { useRental } from "@/context/RentalContext";
import { api } from "@/lib/utils/api";

export default function Corrections({ booking }) {
  const { reload, showToast } = useRental();
  const [owner, setOwner] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/api/auth/me").then((me) => setOwner(hasFullAccess(me.role))).catch((e) => showToast(e.message, "error"));
  }, []);

  const action =
    booking.booking_status === "Completed" ? ["reopen", "Batal tandai dikembalikan"]
    : booking.booking_status === "Confirmed" && booking.picked_up_at ? ["unstart", "Batal mulai sewa"]
    : ["Cancelled", "Rejected"].includes(booking.booking_status) ? ["restore", "Pulihkan booking"]
    : null;
  if (!owner || !action) return null;

  async function run() {
    const reason = window.prompt(`${action[1]}. Alasan koreksi:`);
    if (!reason?.trim()) return;
    setBusy(true);
    try {
      await api(`/api/bookings/${encodeURIComponent(booking.booking_id)}`, "PATCH", { correction: action[0], reason });
      await reload();
      showToast("Koreksi tersimpan.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" disabled={busy} onClick={run} className="w-full py-2 rounded-xl border border-line text-ink-secondary text-xs font-semibold cursor-pointer disabled:opacity-50">
      Salah tekan? {action[1]}
    </button>
  );
}
