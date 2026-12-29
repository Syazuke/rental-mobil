import Image from "next/image";
import { CalendarPlus, Fuel, Settings2, Snowflake } from "lucide-react";
import { priceLabel } from "@/lib/utils/format";
import { DEFAULT_UNIT_IMAGE } from "@/lib/utils/constants";
import { SharedTransitionLink } from "@/components/shared/SharedTransitionLink";
import BookingTrigger from "@/components/layout/BookingTrigger";

export default function VehicleCard({
  unit,
  categoryName,
  priority = false,
  bookingPrefill = null,
  showHourly = false,
}) {
  const href = `/kendaraan/${unit.slug || unit.unit_id}`;
  return (
    <article className="bg-surface rounded-[20px] p-5 border border-line hover:border-brand hover:shadow-lg transition flex flex-col card-shadow">
      <SharedTransitionLink
        href={href}
        className="relative bg-elevated rounded-2xl overflow-hidden aspect-square mb-4 block"
      >
        <Image
          src={unit.image_url || DEFAULT_UNIT_IMAGE}
          alt={unit.unit_name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="vt-shared-image object-cover hover:scale-105 transition duration-300"
          style={{ viewTransitionName: `vehicle-${unit.unit_id}` }}
        />
      </SharedTransitionLink>

      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h2 className="font-bold text-lg text-ink leading-tight">
            {unit.unit_name}
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">{categoryName}</p>
        </div>
        <div className="text-right shrink-0">
          <div className="font-bold text-brand-text text-sm sm:text-base">
            {priceLabel(unit.price)}
          </div>
          {showHourly && Number(unit.hourly_price) > 0 && (
            <div className="text-[11px] font-semibold text-ink-muted mt-0.5">
              {priceLabel(unit.hourly_price, "jam")}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-ink-muted py-3 border-t border-line-subtle mb-4">
        <span className="inline-flex items-center gap-1">
          <Settings2 className="w-3.5 h-3.5" />
          {unit.transmission || "-"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Fuel className="w-3.5 h-3.5" />
          {unit.fuel || "-"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Snowflake className="w-3.5 h-3.5" />
          {unit.ac ? "AC" : "-"}
        </span>
      </div>

      {bookingPrefill ? (
        <div className="mt-auto space-y-2">
          <BookingTrigger
            unitId={unit.unit_id}
            prefill={bookingPrefill}
            className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            Pesan unit ini
          </BookingTrigger>
          <SharedTransitionLink
            href={href}
            className="block w-full text-center py-2 rounded-xl text-xs font-semibold text-ink-secondary hover:text-brand-text transition"
          >
            Lihat detail unit
          </SharedTransitionLink>
        </div>
      ) : (
        <SharedTransitionLink
          href={href}
          className="mt-auto w-full text-center py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition"
        >
          Lihat detail
        </SharedTransitionLink>
      )}
    </article>
  );
}
