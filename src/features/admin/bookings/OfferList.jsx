import { buildOfferWhatsAppUrl, formatTarif } from "@/lib/utils/format";
import { computeBookingPrice, durationPeriod, normalizeDurationUnit, unitPriceFor } from "@/lib/domain/pricing";

export default function OfferList({ booking, unitName, candidates, business, onChangeUnit }) {
  const durationUnit = normalizeDurationUnit(booking.duration_unit);
  const durationValue = Number(booking.duration_value) || Number(booking.duration) || 1;
  const period = durationPeriod(durationUnit);

  if (candidates.length === 0) {
    return (
      <div className="text-ink-muted">
        Tidak ada unit mirip yang tersedia untuk ditawarkan pada jadwal ini.
      </div>
    );
  }

  return candidates.map((u) => {
    const pricing = computeBookingPrice({
      unit: u,
      tariffs: business || {},
      durationUnit,
      durationValue,
      durationDays: Number(booking.duration) || undefined,
      addon: booking.service_addon,
    });
    const rate = unitPriceFor(u, durationUnit);
    return (
      <div key={u.unit_id} className="bg-surface rounded-lg border border-line p-2.5 flex flex-wrap items-center gap-2">
        <div className="flex-1 min-w-0">
          <div className="font-bold text-ink">{u.unit_name}</div>
          <div className="text-ink-muted">
            {u.transmission || "-"} &bull; {u.seats || "-"} kursi &bull;{" "}
            {rate > 0 ? `${formatTarif(rate)}/${period}` : formatTarif(rate)}
          </div>
        </div>
        <a
          href={buildOfferWhatsAppUrl(business.business_name, booking, unitName, u, pricing.total)}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-lg bg-accent-soft text-accent border border-accent/30 font-bold"
        >
          Tawarkan via WA
        </a>
        <button onClick={() => onChangeUnit(booking.booking_id, u.unit_id)} className="px-3 py-1.5 rounded-lg bg-brand text-brand-fg font-bold cursor-pointer">
          Pelanggan setuju, ganti unit
        </button>
      </div>
    );
  });
}
