"use client";

import { Plus } from "lucide-react";
import { formatRupiah, todayISO } from "@/lib/utils/format";
import { buildBoard } from "@/lib/domain/armada";
import { popularUnits, unplatedCount, usageAhead } from "@/lib/domain/grafik";
import { BarList } from "./Charts";
import FinanceSummary from "./FinanceSummary";
import { isRunning } from "@/lib/domain/rental";
import StatusBadge from "@/components/ui/StatusBadge";
import { Card, PageHeader, Stat, BUTTON, shortDate } from "../components/ui";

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
  const unpaid = bookings.reduce((n, b) => n + (Number(b.due) || 0), 0);

  const list = (title, items, when, empty) => (
    <Card title={`${title} (${items.length})`}>
      {!items.length && <p className="text-sm text-ink-subtle">{empty}</p>}
      <ul className="divide-y divide-line-subtle">
        {items.slice(0, 6).map((b) => (
          <li key={b.booking_id}>
            <button onClick={() => onOpenBookingDetail(b.booking_id)} className="w-full flex items-center justify-between gap-3 py-2.5 text-left hover:bg-hover cursor-pointer">
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink truncate">{b.customer_name}</span>
                <span className="block text-xs text-ink-muted truncate">{unitName(b.unit_id)} &bull; {when(b)}</span>
              </span>
              <StatusBadge status={b.booking_status} label={isRunning(b) ? "Sedang Berjalan" : undefined} />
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
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <Stat label="Lewat jadwal kembali" value={stats.overdueCount} tone={stats.overdueCount ? "text-danger-text" : "text-ink"} onClick={onGoToBookings} />
        <Stat label="Menunggu konfirmasi" value={pending.length} onClick={onGoToBookings} />
        <Stat label="Sedang disewa" value={running.length} onClick={onGoToBookings} />
        <Stat label="Mobil tanpa jadwal hari ini" value={`${available} dari ${vehicles.length}`} />
        {owner && <Stat label="Belum dibayar" value={formatRupiah(unpaid)} tone="text-brand-text" />}
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 items-start">
        {list("Perlu konfirmasi", pending, (b) => `mulai ${shortDate(b.start_date)}`, "Tidak ada booking baru.")}
        {list("Siap diserahkan", leaving, (b) => `${shortDate(b.start_date)} ${b.start_time}`, "Tidak ada serah terima tertunda.")}
        {list("Kembali hari ini", returning, (b) => `jam ${b.end_time}`, "Tidak ada jadwal kembali.")}
      </div>
      <div className="grid gap-4 lg:grid-cols-2 my-4">
        <BarList
          title="Mobil terpakai 7 hari ke depan"
          items={usageAhead({ vehicles, bookings, now }).map((d) => ({ label: shortDate(d.day), value: d.used }))}
          max={vehicles.length || 1}
          format={(n) => `${n} dari ${vehicles.length}`}
        />
        <BarList title="Paling sering disewa, 30 hari" items={popularUnits({ units, bookings, today })} format={(n) => `${n} kali`} empty="Belum ada sewa dalam 30 hari terakhir." />
      </div>
      {owner && <FinanceSummary bookings={bookings} />}
    </div>
  );
}
