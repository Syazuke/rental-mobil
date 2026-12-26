"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useRental } from "@/context/RentalContext";
import { downloadBookingReport } from "@/lib/report";
import { filterBookingsByStatus, getBookingStats } from "@/lib/adminMetrics";
import { api } from "@/lib/api";
import AdminSidebar from "@/components/admin/AdminSidebar";
import OverdueAlert from "@/components/admin/OverdueAlert";
import OverviewTab from "@/components/admin/OverviewTab";
import UnitsTab from "@/components/admin/UnitsTab";
import BookingsTab from "@/components/admin/BookingsTab";
import CategoriesTab from "@/components/admin/CategoriesTab";
import ContentTab from "@/components/admin/ContentTab";
import FinanceTab from "@/components/admin/FinanceTab";
import EvaluationTab from "@/components/admin/EvaluationTab";
import { ADMIN_NAV_ITEMS, FINANCE_TABS } from "@/components/admin/adminConfig";
import UnitFormModal from "@/components/admin/UnitFormModal";
import BookingDetailModal from "@/components/admin/BookingDetailModal";
import { AdminSkeleton } from "@/components/Skeletons";

export default function AdminDashboardPage() {
  const router = useRouter();
  const {
    business,
    categories,
    units,
    bookings,
    getCategoryName,
    updateBookingStatus,
    changeBookingUnit,
    setVehicleRepaired,
    saveUnit,
    toggleUnitActive,
    addCategory,
    updateBusiness,
    showToast,
    reload,
    loading,
  } = useRental();

  const [authorized, setAuthorized] = useState(false);
  const [tab, setTab] = useState("overview");
  const [bookingFilter, setBookingFilter] = useState("Semua");

  const [unitModal, setUnitModal] = useState({ open: false, unit: null });
  const [detailBookingId, setDetailBookingId] = useState(null);

  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const [bForm, setBForm] = useState(business);
  useEffect(() => setBForm(business), [business]);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    api("/api/auth/me")
      .then(() => setAuthorized(true))
      .catch(() => router.replace("/admin/login"));
  }, [router]);

  const stats = useMemo(() => getBookingStats(bookings, units, now), [bookings, units, now]);
  const filteredBookings = filterBookingsByStatus(bookings, bookingFilter, stats.overdueBookings);

  const detailBooking = bookings.find((b) => b.booking_id === detailBookingId);
  const detailUnit = detailBooking
    ? units.find((u) => u.unit_id === detailBooking.unit_id)
    : null;

  function openUnitModal(unit = null) {
    setUnitModal({ open: true, unit });
  }

  function closeUnitModal() {
    setUnitModal({ open: false, unit: null });
  }

  function handleSaveUnit(data, existingId) {
    saveUnit(data, existingId);
    setUnitModal({ open: false, unit: null });
  }

  function handleAddCategory(e) {
    e.preventDefault();
    if (!catName.trim()) return;
    addCategory(catName.trim(), catDesc.trim());
    setCatName("");
    setCatDesc("");
  }

  function handleSaveBusiness(e) {
    e.preventDefault();
    updateBusiness({
      ...bForm,
      wa_number: String(bForm.wa_number || "").replace(/[^0-9]/g, ""),
    });
  }

  function exportReport() {
    try {
      const summary = downloadBookingReport({
        bookings,
        units,
        businessName: business.business_name,
      });
      showToast(
        `Laporan Excel berhasil diunduh (${summary.green} baris hijau, ${summary.total - summary.green} baris putih).`,
      );
    } catch {
      showToast("Gagal mengunduh laporan. Silakan coba lagi.", "error");
    }
  }

  async function handleLogout() {
    try {
      await api("/api/auth/logout", "POST");
      await reload();
      router.push("/admin/login");
    } catch {
      showToast("Gagal keluar. Coba lagi.", "error");
    }
  }

  if (!authorized || loading) {
    return <AdminSkeleton />;
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:flex-row transition-colors">
      <AdminSidebar
        business={business}
        tab={tab}
        onSelectTab={setTab}
        pendingCount={stats.pendingCount}
        overdueCount={stats.overdueCount}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="w-full">
          <OverdueAlert
            overdueBookings={stats.overdueBookings}
            units={units}
            business={business}
            onMarkReturned={updateBookingStatus}
          />

          {tab === "overview" && (
            <OverviewTab
              business={business}
              categories={categories}
              units={units}
              bookings={bookings}
              stats={stats}
              now={now}
              onAddUnit={() => openUnitModal()}
              onGoToBookings={() => setTab("bookings")}
              onOpenBookingDetail={setDetailBookingId}
            />
          )}

          {tab === "units" && (
            <UnitsTab
              units={units}
              getCategoryName={getCategoryName}
              onAddUnit={() => openUnitModal()}
              onEditUnit={openUnitModal}
              onToggleUnitActive={toggleUnitActive}
            />
          )}

          {tab === "bookings" && (
            <BookingsTab
              filteredBookings={filteredBookings}
              units={units}
              now={now}
              bookingFilter={bookingFilter}
              onFilterChange={setBookingFilter}
              overdueCount={stats.overdueCount}
              onOpenDetail={setDetailBookingId}
              onExport={exportReport}
            />
          )}

          {tab === "categories" && (
            <CategoriesTab
              categories={categories}
              units={units}
              catName={catName}
              catDesc={catDesc}
              onCatNameChange={setCatName}
              onCatDescChange={setCatDesc}
              onAddCategory={handleAddCategory}
            />
          )}

          {tab === "content" && (
            <ContentTab
              bForm={bForm}
              setBForm={setBForm}
              onSubmit={handleSaveBusiness}
            />
          )}

          {tab === "evaluation" && <EvaluationTab units={units} bookings={bookings} />}

          {FINANCE_TABS.includes(tab) && (
            <FinanceTab
              section={tab}
              title={ADMIN_NAV_ITEMS.find((item) => item.id === tab).label}
              bookings={bookings}
              showToast={showToast}
            />
          )}

        </div>
      </main>

      {unitModal.open && (
        <UnitFormModal
          unit={unitModal.unit}
          categories={categories}
          onSave={handleSaveUnit}
          onClose={closeUnitModal}
        />
      )}

      {detailBooking && (
        <BookingDetailModal
          booking={detailBooking}
          unit={detailUnit}
          bookings={bookings}
          units={units}
          business={business}
          now={now}
          onChangeUnit={changeBookingUnit}
          onClose={() => setDetailBookingId(null)}
          onUpdateStatus={updateBookingStatus}
          onSetVehicleRepaired={setVehicleRepaired}
        />
      )}
    </div>
  );
}
