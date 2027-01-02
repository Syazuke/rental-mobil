"use client";

import { hasFullAccess } from "@/lib/domain/roles";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useRental } from "@/context/RentalContext";
import { filterBookingsByStatus, getBookingStats } from "@/lib/domain/adminMetrics";
import { api } from "@/lib/utils/api";
import AdminSidebar from "@/features/admin/components/AdminSidebar";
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
import CustomersTab from "@/features/admin/customers/CustomersTab";
import { ADMIN_NAV_ITEMS, FINANCE_TABS, getNavItems, getReportTabs } from "@/features/admin/adminConfig";
import UnitFormModal from "@/features/admin/units/UnitFormModal";
import BookingDetailModal from "@/features/admin/bookings/BookingDetailModal";
import { AdminSkeleton } from "@/components/ui/Skeletons";
import useAdminClock from "@/features/admin/hooks/useAdminClock";
import useSidebarWidth from "@/features/admin/hooks/useSidebarWidth";
import useAdminModals from "@/features/admin/hooks/useAdminModals";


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
  const [sidebarWidth, handleSidebarWidthChange, handleSidebarReset] = useSidebarWidth();
  const shellRef = useRef(null);

  const {
    openUnitModal,
    closeUnitModal,
    handleSaveUnit,
    openAreaModal,
    closeAreaModal,
    handleSaveAreaPage,
    openTestimonialModal,
    closeTestimonialModal,
    handleSaveTestimonial,
    handleToggleTestimonialActive,
    unitModal,
    areaModal,
    testimonialModal,
  } = useAdminModals({ saveUnit, saveAreaPage, saveTestimonial });
  const [detailBookingId, setDetailBookingId] = useState(null);

  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const [bForm, setBForm] = useState(business);
  useEffect(() => setBForm(business), [business]);

  useEffect(() => {
    api("/api/auth/me")
      .then((me) => setRole(me.role))
      .catch(() => router.replace("/admin/login"));
  }, [router]);

  const { now, refreshToken } = useAdminClock({ bookings, tab, reload, router });
  const stats = useMemo(() => getBookingStats(bookings, units, now), [bookings, units, now]);
  const filteredBookings = filterBookingsByStatus(bookings, bookingFilter, stats.overdueBookings);

  const detailBooking = bookings.find((b) => b.booking_id === detailBookingId);
  const detailUnit = detailBooking
    ? units.find((u) => u.unit_id === detailBooking.unit_id)
    : null;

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

  async function exportReport() {
    try {
      const [{ rows, extras }, renterData] = await Promise.all([
        api("/api/admin/finance"),
        hasFullAccess(role) ? api("/api/admin/renters") : { rows: [] },
      ]);
      const { downloadOrderReport } = await import("@/lib/domain/financeExport");
      downloadOrderReport({
        role,
        rows,
        extras,
        renters: renterData.rows,
        bookings,
        units,
        month: new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }).slice(0, 7),
        businessName: business.business_name,
      });
      showToast("Laporan Excel berhasil diunduh.");
    } catch (e) {
      showToast(e.message || "Gagal mengunduh laporan. Silakan coba lagi.", "error");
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
              owner={hasFullAccess(role)}
              units={units}
              bookings={bookings}
              stats={stats}
              refreshToken={refreshToken}
              onAddUnit={hasFullAccess(role) ? () => openUnitModal() : undefined}
              onGoToBookings={() => setTab("bookings")}
              onOpenBookingDetail={setDetailBookingId}
            />
          )}


          {tab === "units" && (
            <UnitsTab
              units={units}
              getCategoryName={getCategoryName}
              onAddUnit={hasFullAccess(role) ? () => openUnitModal() : undefined}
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

          {tab === "accounting" && hasFullAccess(role) && <AccountingTab bookings={bookings} showToast={showToast} />}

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
              readOnly={!hasFullAccess(role)}
            />
          )}

          {tab === "customers" && <CustomersTab role={role} showToast={showToast} />}

          {tab === "evaluation" && <EvaluationTab units={units} bookings={bookings} getCategoryName={getCategoryName} owner={hasFullAccess(role)} />}

          {FINANCE_TABS.includes(tab) && (inReports || navItems.some((item) => item.id === tab)) && (
            <FinanceTab
              section={tab}
              role={role}
              title={ADMIN_NAV_ITEMS.find((item) => item.id === tab).label}
              bookings={bookings}
              refreshToken={refreshToken}
              showToast={showToast}
            />
          )}

        </div>
      </main>

      {unitModal.open && (
        <UnitFormModal
          unit={unitModal.unit}
          canEditPrice={hasFullAccess(role)}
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
          onRepeat={() => { setDetailBookingId(null); setTab("bookings"); }}
          onClose={() => setDetailBookingId(null)}
          onUpdateStatus={updateBookingStatus}
          onSetVehicleRepaired={setVehicleRepaired}
        />
      )}
    </div>
  );
}
