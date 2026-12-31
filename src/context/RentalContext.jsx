"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { api } from "@/lib/utils/api";
import { getStatusLabel } from "@/lib/domain/status";
import ToastContainer from "@/components/ui/ToastContainer";

const BookingModal = dynamic(
  () => import("@/features/booking/BookingModal"),
  { ssr: false },
);

const RentalContext = createContext(null);

const EMPTY_BUSINESS = {
  business_name: "",
  tagline: "",
  subtitle: "",
  phone: "",
  wa_number: "",
  email: "",
  address: "",
  hours: "",
  service_area: "",
  description: "",
  bank_name: "",
  bank_account: "",
  bank_holder: "",
  payment_other: "",
  delivery_fee: 0,
  driver_fee: 0,
  deposit_amount: 0,
};

export function RentalProvider({ children, initialData = null }) {
  const [business, setBusiness] = useState(
    initialData?.business
      ? { ...EMPTY_BUSINESS, ...initialData.business }
      : EMPTY_BUSINESS,
  );
  const [categories, setCategories] = useState(initialData?.categories || []);
  const [units, setUnits] = useState(initialData?.units || []);
  const [bookings, setBookings] = useState(initialData?.bookings || []);
  const [areaPages, setAreaPages] = useState(initialData?.areaPages || []);
  const [testimonials, setTestimonials] = useState(initialData?.testimonials || []);
  const [loading, setLoading] = useState(!initialData);
  const pathname = usePathname();

  const [toasts, setToasts] = useState([]);
  const [bookingModal, setBookingModal] = useState({
    open: false,
    unitId: null,
    prefill: {},
  });

  const reload = useCallback(async () => {
    try {
      const data = await api("/api/data");
      setCategories(data.categories);
      setUnits(data.units);
      setBookings(data.bookings);
      setAreaPages(data.areaPages || []);
      setTestimonials(data.testimonials || []);
      if (data.business) setBusiness({ ...EMPTY_BUSINESS, ...data.business });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialData) return;
    reload().catch(() => showToast("Gagal memuat data dari server.", "error"));
  }, [initialData, reload, pathname]);

  function showToast(message, type = "success") {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      3500,
    );
  }

  function openBookingModal(unitId = null, prefill = {}) {
    setBookingModal({ open: true, unitId, prefill });
  }

  function closeBookingModal() {
    setBookingModal({ open: false, unitId: null, prefill: {} });
  }

  async function mutate(url, method, body, message, type = "success") {
    try {
      await api(url, method, body);
    } catch (err) {
      showToast(err.message, "error");
      return { ok: false, error: err.message };
    }
    try {
      await reload();
      showToast(message, type);
    } catch {
      showToast("Tersimpan, tetapi data belum diperbarui. Muat ulang halaman.", "error");
    }
    return { ok: true };
  }

  async function addBooking(payload) {
    const { booking } = await api("/api/bookings", "POST", payload);
    showToast(`Booking ${booking.booking_id} berhasil disimpan!`);
    return booking;
  }

  function changeBookingUnit(bookingId, unitId) {
    return mutate(`/api/bookings/${encodeURIComponent(bookingId)}`, "PATCH", { unit_id: unitId }, `Unit untuk ${bookingId} diganti.`);
  }

  function updateBookingStatus(bookingId, status, options = {}) {
    return mutate(
      `/api/bookings/${encodeURIComponent(bookingId)}`,
      "PATCH",
      { status, ...options },
      `Booking ${bookingId} diperbarui ke ${getStatusLabel(status)}.`,
    );
  }

  function setVehicleRepaired(bookingId, repaired) {
    return mutate(
      `/api/bookings/${encodeURIComponent(bookingId)}`,
      "PATCH",
      { vehicle_repaired: Boolean(repaired) },
      repaired
        ? `Kendaraan untuk ${bookingId} ditandai sudah diperbaiki.`
        : `Tanda perbaikan kendaraan untuk ${bookingId} dibatalkan.`,
    );
  }

  function saveUnit(data, existingId = null) {
    return mutate(
      "/api/admin/units",
      "POST",
      { ...data, unit_id: existingId },
      existingId
        ? `Unit ${data.unit_name} diperbarui.`
        : `Unit ${data.unit_name} berhasil ditambahkan.`,
    );
  }

  function toggleUnitActive(unitId) {
    const u = units.find((x) => x.unit_id === unitId);
    if (!u) return;
    return mutate(
      "/api/admin/units",
      "POST",
      { unit_id: unitId, active: !u.active },
      `${u.unit_name} ${!u.active ? "diaktifkan" : "dinonaktifkan"}.`,
      "info",
    );
  }

  function addCategory(name, description = "") {
    return mutate(
      "/api/admin/categories",
      "POST",
      { category_name: name, description },
      `Kategori "${name}" ditambahkan.`,
    );
  }

  function updateBusiness(patch) {
    return mutate(
      "/api/admin/business",
      "POST",
      { ...business, ...patch },
      "Konten bisnis berhasil diperbarui.",
    );
  }

  function saveAreaPage(data, existingId = null) {
    return mutate(
      "/api/admin/areas",
      "POST",
      { ...data, area_id: existingId || data.area_id || null },
      existingId
        ? `Halaman area ${data.title} diperbarui.`
        : `Halaman area ${data.title} berhasil ditambahkan.`,
    );
  }

  function saveTestimonial(data, existingId = null) {
    return mutate(
      "/api/admin/testimonials",
      "POST",
      { ...data, testimonial_id: existingId || data.testimonial_id || null },
      existingId
        ? `Dokumentasi "${data.title}" diperbarui.`
        : `Dokumentasi "${data.title}" berhasil ditambahkan.`,
    );
  }

  function getCategoryName(catId) {
    return (
      categories.find((c) => String(c.category_id) === String(catId))
        ?.category_name || "Lainnya"
    );
  }

  return (
    <RentalContext.Provider
      value={{
        business,
        categories,
        units,
        bookings,
        areaPages,
        testimonials,
        getCategoryName,
        reload,
        showToast,
        openBookingModal,
        closeBookingModal,
        addBooking,
        updateBookingStatus,
        changeBookingUnit,
        setVehicleRepaired,
        saveUnit,
        toggleUnitActive,
        addCategory,
        updateBusiness,
        saveAreaPage,
        saveTestimonial,
        loading,
      }}
    >
      {children}

      {bookingModal.open && (
        <BookingModal
          open={bookingModal.open}
          unitId={bookingModal.unitId}
          prefill={bookingModal.prefill}
          onClose={closeBookingModal}
        />
      )}

      {toasts.length > 0 && <ToastContainer toasts={toasts} />}
    </RentalContext.Provider>
  );
}

export function useRental() {
  return useContext(RentalContext);
}
