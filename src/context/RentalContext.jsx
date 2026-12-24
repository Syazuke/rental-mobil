"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { X } from "lucide-react";
import {
  INITIAL_BOOKINGS,
  INITIAL_BUSINESS,
  INITIAL_CATEGORIES,
  INITIAL_UNITS,
} from "@/lib/mockData";
import { hasBookingConflict } from "@/lib/format";
import { getStatusLabel } from "@/lib/status";
import BookingForm from "@/components/BookingForm";

const RentalContext = createContext(null);
const STORAGE_KEY = "sewa_mobil_nextjs_state_v8";

export function RentalProvider({ children }) {
  const [business, setBusiness] = useState(INITIAL_BUSINESS);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [units, setUnits] = useState(INITIAL_UNITS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [hydrated, setHydrated] = useState(false);

  const [toasts, setToasts] = useState([]);
  const [bookingModal, setBookingModal] = useState({ open: false, unitId: null, prefill: {} });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.business) setBusiness(p.business);
        if (Array.isArray(p.categories)) setCategories(p.categories);
        if (Array.isArray(p.units)) setUnits(p.units);
        if (Array.isArray(p.bookings)) setBookings(p.bookings);
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ business, categories, units, bookings }));
    } catch {}
  }, [business, categories, units, bookings, hydrated]);

  function showToast(message, type = "success") {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }

  function openBookingModal(unitId = null, prefill = {}) {
    setBookingModal({ open: true, unitId, prefill });
  }

  function closeBookingModal() {
    setBookingModal({ open: false, unitId: null, prefill: {} });
  }

  function addBooking(booking) {
    setBookings((prev) => [booking, ...prev]);
    showToast(`Booking ${booking.booking_id} berhasil disimpan!`);
  }

  function updateBookingStatus(bookingId, newStatus) {
    const target = bookings.find((b) => b.booking_id === bookingId);
    if (!target) return { ok: false, error: "Booking tidak ditemukan." };
    if (newStatus === "Confirmed") {
      const conflict = hasBookingConflict(bookings, target.unit_id, target.start_date, target.end_date, bookingId);
      if (conflict) {
        const msg = `Gagal! Benturan jadwal dengan ${conflict.booking_id} (BR-06).`;
        showToast(msg, "error");
        return { ok: false, error: msg };
      }
    }
    const stamp = new Date().toLocaleString("id-ID");
    setBookings((prev) =>
      prev.map((b) =>
        b.booking_id === bookingId
          ? {
              ...b,
              booking_status: newStatus,
              ...(newStatus === "Completed" && b.booking_status !== "Completed" ? { vehicle_repaired: false } : {}),
              history: [
                ...(b.history || []),
                { status: newStatus, time: stamp, note: `Status diubah menjadi ${getStatusLabel(newStatus)} oleh Admin` },
              ],
            }
          : b
      )
    );
    setUnits((prev) =>
      prev.map((u) => {
        if (u.unit_id !== target.unit_id) return u;
        if (newStatus === "Confirmed") return { ...u, availability_status: "rented" };
        if (["Completed", "Cancelled", "Rejected"].includes(newStatus)) return { ...u, availability_status: "available" };
        return u;
      })
    );
    showToast(`Booking ${bookingId} diperbarui ke ${getStatusLabel(newStatus)}.`);
    return { ok: true };
  }

  function setVehicleRepaired(bookingId, repaired) {
    const target = bookings.find((b) => b.booking_id === bookingId);
    if (!target) return { ok: false, error: "Booking tidak ditemukan." };
    if (target.booking_status !== "Completed") {
      const msg = "Tandai sewa selesai (Dikembalikan) terlebih dahulu sebelum menandai kendaraan sudah diperbaiki.";
      showToast(msg, "warning");
      return { ok: false, error: msg };
    }
    const stamp = new Date().toLocaleString("id-ID");
    setBookings((prev) =>
      prev.map((b) =>
        b.booking_id === bookingId
          ? {
              ...b,
              vehicle_repaired: Boolean(repaired),
              history: [
                ...(b.history || []),
                {
                  status: b.booking_status,
                  time: stamp,
                  note: repaired
                    ? "Kendaraan ditandai sudah diperbaiki oleh Admin"
                    : "Tanda perbaikan kendaraan dibatalkan oleh Admin",
                },
              ],
            }
          : b
      )
    );
    showToast(
      repaired
        ? `Kendaraan untuk ${bookingId} ditandai sudah diperbaiki.`
        : `Tanda perbaikan kendaraan untuk ${bookingId} dibatalkan.`
    );
    return { ok: true };
  }

  function saveUnit(data, existingId = null) {
    if (Number(data.price) <= 0) {
      showToast("Harga unit harus bernilai positif (BR-02).", "error");
      return;
    }
    if (existingId) {
      setUnits((prev) => prev.map((u) => (u.unit_id === existingId ? { ...u, ...data } : u)));
      showToast(`Unit ${data.unit_name} diperbarui.`);
    } else {
      const newId = `UNT-${String(units.length + 1).padStart(3, "0")}`;
      setUnits((prev) => [
        ...prev,
        {
          unit_id: newId,
          ...data,
          doors: 4,
          ac: "Ya",
          range_km: "550 km",
          service_type: "Lepas Kunci / Dengan Supir",
          active: true,
          features: ["ABS", "Airbag", "AC Digital", "Bluetooth Audio"],
        },
      ]);
      showToast(`Unit baru ${newId} berhasil ditambahkan.`);
    }
  }

  function toggleUnitActive(unitId) {
    const u = units.find((x) => x.unit_id === unitId);
    if (!u) return;
    setUnits((prev) => prev.map((x) => (x.unit_id === unitId ? { ...x, active: !x.active } : x)));
    showToast(`${u.unit_name} ${!u.active ? "diaktifkan" : "dinonaktifkan"}.`, "info");
  }

  function addCategory(name, description = "") {
    const nextId = Math.max(0, ...categories.map((c) => c.category_id)) + 1;
    setCategories((prev) => [...prev, { category_id: nextId, category_name: name, description }]);
    showToast(`Kategori "${name}" ditambahkan.`);
  }

  function updateBusiness(patch) {
    setBusiness((prev) => ({ ...prev, ...patch }));
    showToast("Konten bisnis berhasil diperbarui.");
  }

  function getCategoryName(catId) {
    return categories.find((c) => String(c.category_id) === String(catId))?.category_name || "Lainnya";
  }

  return (
    <RentalContext.Provider
      value={{
        business,
        categories,
        units,
        bookings,
        getCategoryName,
        showToast,
        openBookingModal,
        closeBookingModal,
        addBooking,
        updateBookingStatus,
        setVehicleRepaired,
        saveUnit,
        toggleUnitActive,
        addCategory,
        updateBusiness,
      }}
    >
      {children}

      {bookingModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-surface border border-brand/20 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-surface border-b border-white/10 px-6 py-4 flex items-center justify-between rounded-t-3xl z-10">
              <div>
                <h3 className="font-bold text-lg text-zinc-100">Formulir Pemesanan Unit</h3>
                <p className="text-xs text-zinc-400">Estimasi harga dihitung otomatis. Status awal: {getStatusLabel("Pending")}.</p>
              </div>
              <button
                onClick={closeBookingModal}
                className="w-9 h-9 rounded-full bg-elevated hover:bg-white/10 flex items-center justify-center text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              <BookingForm
                defaultUnitId={bookingModal.unitId}
                prefill={bookingModal.prefill}
                onDone={closeBookingModal}
              />
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => {
          const cls =
            t.type === "error"
              ? "bg-red-600 text-white"
              : t.type === "warning"
              ? "bg-brand text-black"
              : t.type === "info"
              ? "bg-elevated text-zinc-100 border border-brand/30"
              : "bg-accent text-black";
          return (
            <div key={t.id} className={`px-4 py-3 rounded-2xl shadow-lg text-sm font-medium ${cls}`}>
              {t.message}
            </div>
          );
        })}
      </div>
    </RentalContext.Provider>
  );
}

export function useRental() {
  return useContext(RentalContext);
}
