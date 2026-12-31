"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useRental } from "@/context/RentalContext";
const downloadBookingReport = async (...args) => (await import("@/lib/domain/report")).downloadBookingReport(...args);
import { filterBookingsByStatus, getBookingStats } from "@/lib/domain/adminMetrics";
import { api } from "@/lib/utils/api";
import AdminSidebar from "@/features/admin/components/AdminSidebar";
import { getDueTime } from "@/lib/utils/format";
import OverdueAlert from "@/features/admin/components/OverdueAlert";
import OverviewTab from "@/features/admin/overview/OverviewTab";
import ArmadaTab from "@/features/admin/units/ArmadaTab";
import UnitsTab from "@/features/admin/units/UnitsTab";
import BookingsTab from "@/features/admin/bookings/BookingsTab";
import CategoriesTab from "@/features/admin/units/CategoriesTab";
import ContentTab from "@/features/admin/overview/ContentTab";
import AreaPagesTab from "@/features/admin/areas/AreaPagesTab";
import AreaPageFormModal from "@/features/admin/areas/AreaPageFormModal";
import TestimonialsTab from "@/features/admin/testimonials/TestimonialsTab";
import TestimonialFormModal from "@/features/admin/testimonials/TestimonialFormModal";
import FinanceTab from "@/features/admin/finance/FinanceTab";
import AccountingTab from "@/features/admin/finance/AccountingTab";
import EvaluationTab from "@/features/admin/finance/EvaluationTab";
import { ADMIN_NAV_ITEMS, FINANCE_TABS, getNavItems, getReportTabs } from "@/features/admin/adminConfig";
import UnitFormModal from "@/features/admin/units/UnitFormModal";
import BookingDetailModal from "@/features/admin/bookings/BookingDetailModal";
import { AdminSkeleton } from "@/components/ui/Skeletons";
import {
  ADMIN_SIDEBAR_DEFAULT_WIDTH,
  clampSidebarWidth,
  readStoredSidebarWidth,
  writeStoredSidebarWidth,
} from "@/features/admin/sidebarLayout";

export default function AdminDashboardPage() {
  const router = useRouter();
  const {
    business,
    categories,
    units,
    bookings,
    areaPages,
    testimonials,
    getCategoryName,
    updateBookingStatus,
    changeBookingUnit,
    setVehicleRepaired,
    saveUnit,
    toggleUnitActive,
    addCategory,
    updateBusiness,
    saveAreaPage,
    saveTestimonial,
    showToast,
    reload,
    loading,
  } = useRental();

  const [role, setRole] = useState(null);
  const [tab, setTab] = useState("overview");
  const [bookingFilter, setBookingFilter] = useState("Semua");
  const [sidebarWidth, setSidebarWidth] = useState(ADMIN_SIDEBAR_DEFAULT_WIDTH);
  const shellRef = useRef(null);

  const [unitModal, setUnitModal] = useState({ open: false, unit: null });
  const [areaModal, setAreaModal] = useState({ open: false, page: null });
  const [testimonialModal, setTestimonialModal] = useState({ open: false, item: null });
  const [detailBookingId, setDetailBookingId] = useState(null);

  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const [bForm, setBForm] = useState(business);
  useEffect(() => setBForm(business), [business]);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const current = Date.now();
    const wait = bookings.reduce((min, b) => {
      const left = b.booking_status === "Confirmed" ? getDueTime(b) - current : 0;
      return left > 0 ? Math.min(min, left) : min;
    }, 30000);
    const timer = setTimeout(() => setNow(new Date()), wait);
    return () => clearTimeout(timer);
  }, [bookings, now]);

  useEffect(() => {
    const refresh = () => {
      setNow(new Date());
      if (document.hidden) return;
      api("/api/auth/me")
        .then(() => tab !== "content" && reload())
        .catch((err) => err.status === 401 && router.replace("/admin/login"));
    };
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [tab, reload, router]);

  useEffect(() => {
    api("/api/auth/me")
      .then((me) => setRole(me.role))
      .catch(() => router.replace("/admin/login"));
  }, [router]);

  useEffect(() => {
    setSidebarWidth(readStoredSidebarWidth(window.localStorage));
  }, []);

  function handleSidebarWidthChange(next) {
    const clamped = clampSidebarWidth(next);
    setSidebarWidth(clamped);
    writeStoredSidebarWidth(clamped, window.localStorage);
  }

  function handleSidebarReset() {
    handleSidebarWidthChange(ADMIN_SIDEBAR_DEFAULT_WIDTH);
  }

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

  async function handleSaveUnit(data, existingId) {
    const result = await saveUnit(data, existingId);
    if (result.ok) closeUnitModal();
  }

  function openAreaModal(page = null) {
    setAreaModal({ open: true, page });
  }

  function closeAreaModal() {
    setAreaModal({ open: false, page: null });
  }

  async function handleSaveAreaPage(data, existingId) {
    const result = await saveAreaPage(data, existingId);
    if (result.ok) closeAreaModal();
  }

  function openTestimonialModal(item = null) {
    setTestimonialModal({ open: true, item });
  }

  function closeTestimonialModal() {
    setTestimonialModal({ open: false, item: null });
  }

  async function handleSaveTestimonial(data, existingId) {
    const result = await saveTestimonial(data, existingId);
    if (result.ok) closeTestimonialModal();
  }

  function handleToggleTestimonialActive(item) {
    return saveTestimonial(
      {
        title: item.title,
        location: item.location,
        handover_date: item.handover_date,
        image_url: item.image_url,
        area_id: item.area_id,
        sort_order: item.sort_order,
        active: !item.active,
      },
      item.testimonial_id,
    );
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    if (!catName.trim()) return;
    if (!(await addCategory(catName.trim(), catDesc.trim())).ok) return;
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

  if (!role || loading) {
    return <AdminSkeleton />;
  }

  const navItems = getNavItems(role);
  const reportTabs = getReportTabs(role);
  const inReports = reportTabs.some((item) => item.id === tab);

  return (
    <div
      ref={shellRef}
      className="admin-shell min-h-screen bg-canvas flex flex-col lg:flex-row transition-colors"
    >
      <AdminSidebar
        business={business}
        items={navItems}
        tab={inReports ? reportTabs[0].id : tab}
        onSelectTab={setTab}
        pendingCount={stats.pendingCount}
        overdueCount={stats.overdueCount}
        onLogout={handleLogout}
        width={sidebarWidth}
        onWidthChange={handleSidebarWidthChange}
        onReset={handleSidebarReset}
        shellRef={shellRef}
      />

      <main className="admin-main flex-1 min-w-0 p-3 pb-24 sm:p-6 sm:pb-24 lg:p-8">
        <div className="w-full max-w-[1600px] mx-auto">
          <OverdueAlert
            key={tab === "overview" ? "open" : "closed"}
            defaultOpen={tab === "overview"}
            overdueBookings={stats.overdueBookings}
            units={units}
            business={business}
            now={now}
            onMarkReturned={updateBookingStatus}
            onOpenDetail={setDetailBookingId}
          />

          {inReports && (
            <div className="flex gap-1 overflow-x-auto bg-surface border border-line rounded-xl p-1 mb-4 w-fit max-w-full">
              {reportTabs.map((item) => (
                <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => setTab(item.id)} className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer ${tab === item.id ? "bg-brand text-brand-fg" : "text-ink-muted"}`}>
                  {item.shortLabel}
                </button>
              ))}
            </div>
          )}

          {tab === "overview" && (
            <OverviewTab
              owner={role === "owner"}
              units={units}
              bookings={bookings}
              stats={stats}
              onAddUnit={role === "owner" ? () => openUnitModal() : undefined}
              onGoToBookings={() => setTab("bookings")}
              onOpenBookingDetail={setDetailBookingId}
            />
          )}


          {tab === "units" && (
            <UnitsTab
              units={units}
              getCategoryName={getCategoryName}
              onAddUnit={role === "owner" ? () => openUnitModal() : undefined}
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

          {tab === "board" && <ArmadaTab units={units} bookings={bookings} now={now} onOpenDetail={setDetailBookingId} />}

          {tab === "accounting" && role === "owner" && <AccountingTab bookings={bookings} showToast={showToast} />}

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

          {tab === "areas" && (
            <AreaPagesTab
              areaPages={areaPages}
              onAddArea={() => openAreaModal()}
              onEditArea={openAreaModal}
            />
          )}

          {tab === "testimonials" && (
            <TestimonialsTab
              testimonials={testimonials}
              areaPages={areaPages}
              onAdd={() => openTestimonialModal()}
              onEdit={openTestimonialModal}
              onToggleActive={handleToggleTestimonialActive}
            />
          )}

          {tab === "content" && (
            <ContentTab
              bForm={bForm}
              setBForm={setBForm}
              onSubmit={handleSaveBusiness}
              readOnly={role !== "owner"}
            />
          )}

          {tab === "evaluation" && <EvaluationTab units={units} bookings={bookings} getCategoryName={getCategoryName} owner={role === "owner"} />}

          {FINANCE_TABS.includes(tab) && (inReports || navItems.some((item) => item.id === tab)) && (
            <FinanceTab
              section={tab}
              role={role}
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
          canEditPrice={role === "owner"}
          categories={categories}
          onSave={handleSaveUnit}
          onClose={closeUnitModal}
        />
      )}

      {areaModal.open && (
        <AreaPageFormModal
          page={areaModal.page}
          onSave={handleSaveAreaPage}
          onClose={closeAreaModal}
        />
      )}

      {testimonialModal.open && (
        <TestimonialFormModal
          item={testimonialModal.item}
          areaPages={areaPages}
          onSave={handleSaveTestimonial}
          onClose={closeTestimonialModal}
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
