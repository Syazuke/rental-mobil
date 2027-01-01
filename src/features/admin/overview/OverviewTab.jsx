"use client";

import { Plus } from "lucide-react";
import { formatRupiah, todayISO } from "@/lib/utils/format";
import { buildBoard } from "@/lib/domain/armada";
import { popularUnits, unplatedCount } from "@/lib/domain/grafik";
import { buildTodayTasks, buildPartnerCarsSlot } from "@/lib/domain/dashboardTasks";
import { ColumnChart } from "./Charts";
import FinanceSummary from "./FinanceSummary";
import { isRunning } from "@/lib/domain/rental";
import StatusBadge from "@/components/ui/StatusBadge";
import { Card, PageHeader, Stat, BUTTON, shortDate } from "../components/ui";
import NamaNik from "@/features/admin/components/NamaNik";

export default function OverviewTab({
  owner,
  units,
  bookings,
  stats,
  partnerCars,
  refreshToken,
  onAddUnit,
  onGoToBookings,
  onOpenBookingDetail,
}) {
  const today = todayISO();
  const unitName = (id) => units.find((u) => u.unit_id === id)?.unit_name || id;
  const pending = bookings.filter((b) => b.booking_status === "Pending");
  const running = bookings.filter(isRunning);
  const vehicles = units.flatMap((u) => u.vehicles || []);
  const now = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16);
  const free = buildBoard({ vehicles, bookings, month: today.slice(0, 7), now }).today.free.length;
  const available = Math.max(0, free - unplatedCount({ vehicles, bookings, day: today }));
  const tasks = buildTodayTasks({
    bookings,
    units,
    overdueBookings: stats.overdueBookings,
    today,
  });
  const lateBookings = tasks.telat.map((item) => item.booking);
  const partnerSlot = buildPartnerCarsSlot(partnerCars);
  const popular = popularUnits({ units, bookings, today });
  const idle = popular.filter((u) => !u.value);

  const list = (title, items, when, empty) => (
    <Card title={`${title} (${items.length})`}>
      {!items.length && <p className="text-sm text-ink-subtle">{empty}</p>}
      <ul className="divide-y divide-line-subtle">
        {items.slice(0, 6).map((b) => (
          <li key={b.booking_id}>
            <button onClick={() => onOpenBookingDetail(b.booking_id)} className="w-full flex items-center justify-between gap-3 py-2.5 text-left hover:bg-hover cursor-pointer">
              <span className="min-w-0">
                <span className="block truncate">
                  <NamaNik nama={b.customer_name} nik={b.nik_masked} phone={b.phone_number} />
                </span>
                <span className="block text-xs text-ink-muted truncate">{unitName(b.unit_id)} &bull; {when(b)}</span>
              </span>
              <StatusBadge status={b.booking_status} paymentStatus={b.payment_status} label={isRunning(b) ? "Sedang Berjalan" : undefined} />
            </button>
          </li>
        ))}
      </ul>
      {items.length > 6 && <button onClick={onGoToBookings} className="mt-2 text-sm font-semibold text-brand-text cursor-pointer">Lihat semua</button>}
    </Card>
  );

  return (
    <div className="space-y-5">
      <PageHeader title="Overview" description={shortDate(today)}>
        {onAddUnit && <button onClick={onAddUnit} className={`${BUTTON} inline-flex items-center gap-2`}><Plus className="w-4 h-4" /> Tambah Unit</button>}
      </PageHeader>

      <section className="space-y-3" aria-labelledby="tugas-hari-ini">
        <div>
          <h2 id="tugas-hari-ini" className="text-lg font-extrabold text-ink">Tugas hari ini</h2>
          <p className="text-sm text-ink-muted">{shortDate(today)} &bull; Antar, kembali, telat, dan tagih.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Stat label="Antar" value={tasks.counts.antar} onClick={onGoToBookings} />
          <Stat label="Kembali" value={tasks.counts.kembali} onClick={onGoToBookings} />
          <Stat label="Telat" value={tasks.counts.telat} tone={tasks.counts.telat ? "text-danger-text" : "text-ink"} onClick={onGoToBookings} />
          <Stat label="Tagih" value={tasks.counts.tagih} onClick={onGoToBookings} />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-4 items-start">
          {list("Antar", tasks.antar, (b) => `${shortDate(b.start_date)} ${b.start_time || ""}`.trim(), "Tidak ada serah terima hari ini.")}
          {list("Kembali", tasks.kembali, (b) => `jam ${b.end_time || "-"}`, "Tidak ada unit kembali hari ini.")}
          {list("Telat", lateBookings, (b) => `jatuh tempo ${shortDate(b.end_date)}`, "Tidak ada sewa lewat jadwal.")}
          {list("Tagih", tasks.tagih, (b) => `sisa ${formatRupiah(b.due)}`, "Tidak ada tagihan tertunda.")}
        </div>
      </section>

      <Card
        title="Mobil di rekan"
        description="Unit titipan rekanan yang sedang berjalan."
      >
        {partnerSlot.ready ? (
          <ul className="divide-y divide-line-subtle text-sm">
            {partnerSlot.items.map((item, index) => (
              <li key={item.booking_id || item.plate_number || index} className="flex items-center justify-between gap-3 py-2 text-ink">
                <span>{item.label || item.plate_number || item.name || "Unit rekan"}</span>
                {item.status && <StatusBadge status={item.status} />}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">{partnerSlot.emptyMessage}</p>
        )}
      </Card>

      <section className="space-y-4" aria-label="Ringkasan operasional">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Stat label="Lewat jadwal kembali" value={stats.overdueCount} tone={stats.overdueCount ? "text-danger-text" : "text-ink"} onClick={onGoToBookings} />
          <Stat label="Menunggu konfirmasi" value={pending.length} onClick={onGoToBookings} />
          <Stat label="Sedang disewa" value={running.length} onClick={onGoToBookings} />
          <Stat label="Mobil tanpa jadwal hari ini" value={`${available} dari ${vehicles.length}`} />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 items-start">
          {list("Perlu konfirmasi", pending, (b) => `mulai ${shortDate(b.start_date)}`, "Tidak ada booking baru.")}
        </div>
      </section>

      {owner && <FinanceSummary bookings={bookings} refreshToken={refreshToken} />}

      <div className="space-y-2">
        <ColumnChart
          title="5 armada paling lama disewa, 30 hari terakhir"
          items={popular.filter((u) => u.value).slice(0, 5).map((u) => ({ label: `${u.label} (${u.value}x)`, value: u.days }))}
          series={[{ key: "value", label: "Lama sewa (hari)", tone: "bg-brand" }]}
          format={(n) => `${n} hari`}
          short={String}
        />
        {idle.length > 0 && (
          <details className="text-sm text-ink-muted">
            <summary className="cursor-pointer font-semibold">{idle.length} unit belum tersewa dalam 30 hari</summary>
            <p className="mt-1">{idle.map((u) => u.label).join(", ")}</p>
          </details>
        )}
      </div>
    </div>
  );
}
