"use client";

import { X } from "lucide-react";
import { getStatusLabel } from "@/lib/status";
import BookingForm from "@/components/BookingForm";

export default function BookingModal({ open, unitId, prefill, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-surface border border-brand/20 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-surface border-b border-white/10 px-6 py-4 flex items-center justify-between rounded-t-3xl z-10">
          <div>
            <h3 className="font-bold text-lg text-zinc-100">Formulir Pemesanan Unit</h3>
            <p className="text-xs text-zinc-400">Estimasi harga dihitung otomatis. Status awal: {getStatusLabel("Pending")}.</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-elevated hover:bg-white/10 flex items-center justify-center text-zinc-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">
          <BookingForm defaultUnitId={unitId} prefill={prefill} onDone={onClose} />
        </div>
      </div>
    </div>
  );
}
