"use client";

import { Plus } from "lucide-react";
import { formatRupiah, todayISO } from "@/lib/utils/format";
import { buildBoard } from "@/lib/domain/armada";
import { popularUnits, unplatedCount, usageAhead } from "@/lib/domain/grafik";
import { buildTodayTasks } from "@/lib/domain/dashboardTasks";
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
  const dayName = (day) => new Date(`${day}T00:00:00`).toLocaleDateString("id-ID", { weekday: "short", day: "numeric" });
  const usage = usageAhead({ vehicles, bookings, now }).map((d) => ({ label: dayName(d.day), value: d.used }));
  const totalDue = tasks.tagih.reduce((n, b) => n + Number(b.due), 0);
  const popular = popularUnits({ units, bookings, today });
  const idle = popular.filter((u) => !u.value);

  // Daftar kosong tidak ditampilkan supaya yang perlu dikerjakan langsung terlihat.
  const list = (title, items, when) => items.length > 0 && (
    <Card title={`${title} (${items.length})`}>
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

  const hasTasks = tasks.telat.length + tasks.antar.length + tasks.kembali.length + pending.length + tasks.tagih.length > 0;

  return (
    <div className="space-y-5">
      <PageHeader title="Beranda" description={shortDate(today)}>
        {onAddUnit && <button onClick={onAddUnit} className={`${BUTTON} inline-flex items-center gap-2`}><Plus className="w-4 h-4" /> Tambah Unit</button>}
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Telat kembali" value={tasks.counts.telat} tone={tasks.counts.telat ? "text-danger-text" : "text-ink"} onClick={onGoToBookings} />
        <Stat label="Antar hari ini" value={tasks.counts.antar} onClick={onGoToBookings} />
        <Stat label="Kembali hari ini" value={tasks.counts.kembali} onClick={onGoToBookings} />
        <Stat label="Menunggu konfirmasi" value={pending.length} onClick={onGoToBookings} />
        <Stat label="Sedang disewa" value={running.length} onClick={onGoToBookings} />
        <Stat label="Mobil tanpa jadwal" value={`${available} dari ${vehicles.length}`} />
      </div>

      <section className="space-y-3" aria-labelledby="tugas-hari-ini">
        <h2 id="tugas-hari-ini" className="text-lg font-extrabold text-ink">Tugas hari ini</h2>
        {!hasTasks && <p className="text-sm text-ink-muted">Tidak ada yang perlu ditindaklanjuti.</p>}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-start">
          {list("Telat", lateBookings, (b) => `jatuh tempo ${shortDate(b.end_date)}`)}
          {list("Antar", tasks.antar, (b) => `${shortDate(b.start_date)} ${b.start_time || ""}`.trim())}
          {list("Kembali", tasks.kembali, (b) => `jam ${b.end_time || "-"}`)}
          {list("Perlu konfirmasi", pending, (b) => `mulai ${shortDate(b.start_date)}`)}
          {list(`Tagih ${formatRupiah(totalDue)}`, tasks.tagih, (b) => `sisa ${formatRupiah(b.due)}`)}
        </div>
      </section>

      <ColumnChart
        title={`Mobil terpakai 7 hari ke depan (total ${vehicles.length})`}
        items={usage}
        series={[{ key: "value", label: "Mobil terpakai", tone: "bg-brand" }]}
        max={Math.max(1, vehicles.length)}
        short={String}
      />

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
