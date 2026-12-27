"use client";

import { X } from "lucide-react";
import { getStatusLabel } from "@/lib/domain/status";
import BookingForm from "@/features/booking/BookingForm";

export default function BookingModal({ open, unitId, prefill, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm">
      <div className="bg-surface border border-line rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-surface border-b border-line-subtle px-6 py-4 flex items-center justify-between rounded-t-3xl z-10">
          <div>
            <h3 className="font-bold text-lg sm:text-2xl text-ink">
              Formulir Pemesanan Unit
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-elevated hover:bg-hover flex items-center justify-center text-ink-muted cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">
          <BookingForm
            defaultUnitId={unitId}
            prefill={prefill}
            onDone={onClose}
          />
        </div>
      </div>
    </div>
  );
}
