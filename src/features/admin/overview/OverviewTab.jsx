"use client";

import { Plus } from "lucide-react";
import { formatRupiah, todayISO } from "@/lib/utils/format";
import { buildBoard } from "@/lib/domain/armada";
import { popularUnits, unplatedCount } from "@/lib/domain/grafik";
import { ColumnChart } from "./Charts";
import FinanceSummary from "./FinanceSummary";
import { isRunning } from "@/lib/domain/rental";
import StatusBadge from "@/components/ui/StatusBadge";
import { Card, PageHeader, Stat, BUTTON, shortDate } from "../components/ui";
import NamaNik from "@/features/admin/components/NamaNik";

export default function OverviewTab({ owner, units, bookings, stats, onAddUnit, onGoToBookings, onOpenBookingDetail }) {
  const today = todayISO();
  const unitName = (id) => units.find((u) => u.unit_id === id)?.unit_name || id;
  const pending = bookings.filter((b) => b.booking_status === "Pending");
  const leaving = bookings.filter((b) => b.booking_status === "Confirmed" && !b.picked_up_at && b.start_date <= today);
  const returning = bookings.filter((b) => isRunning(b) && b.end_date === today);
  const running = bookings.filter(isRunning);
  const vehicles = units.flatMap((u) => u.vehicles || []);
  const now = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16);
  const free = buildBoard({ vehicles, bookings, month: today.slice(0, 7), now }).today.free.length;
  const available = Math.max(0, free - unplatedCount({ vehicles, bookings, day: today }));
  // Yang sudah lewat jadwal cukup muncul di peringatan merah, tidak diulang di daftar.
  const late = new Set(stats.overdueBookings.map((o) => o.booking.booking_id));
  const toHandOver = leaving.filter((b) => !late.has(b.booking_id));
  const toCollect = bookings.filter((b) => ["Confirmed", "Completed"].includes(b.booking_status) && Number(b.due) > 0);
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

  const operations = (
    <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Lewat jadwal kembali" value={stats.overdueCount} tone={stats.overdueCount ? "text-danger-text" : "text-ink"} onClick={onGoToBookings} />
        <Stat label="Menunggu konfirmasi" value={pending.length} onClick={onGoToBookings} />
        <Stat label="Sedang disewa" value={running.length} onClick={onGoToBookings} />
        <Stat label="Mobil tanpa jadwal hari ini" value={`${available} dari ${vehicles.length}`} />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 items-start">
        {list("Perlu konfirmasi", pending, (b) => `mulai ${shortDate(b.start_date)}`, "Tidak ada booking baru.")}
        {list("Siap diserahkan", toHandOver, (b) => `${shortDate(b.start_date)} ${b.start_time}`, "Tidak ada serah terima tertunda.")}
        {list("Kembali hari ini", returning, (b) => `jam ${b.end_time}`, "Tidak ada jadwal kembali.")}
      </div>
      {!owner && list("Perlu ditagih", toCollect, (b) => `sisa ${formatRupiah(b.due)}`, "Tidak ada tagihan tertunda.")}
    </>
  );

  return (
    <div className="space-y-5">
      <PageHeader title="Overview" description={shortDate(today)}>
        {onAddUnit && <button onClick={onAddUnit} className={`${BUTTON} inline-flex items-center gap-2`}><Plus className="w-4 h-4" /> Tambah Unit</button>}
      </PageHeader>
      {owner ? <FinanceSummary bookings={bookings}>{operations}</FinanceSummary> : operations}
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
