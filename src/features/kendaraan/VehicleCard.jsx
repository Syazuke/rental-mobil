"use client";

import Image from "next/image";
import {
  CalendarPlus,
  Eye,
  Fuel,
  MessageCircle,
  Settings2,
  Snowflake,
} from "lucide-react";
import { useRental } from "@/context/RentalContext";
import { priceLabel } from "@/lib/utils/format";
import { acLabel } from "@/lib/domain/units";
import { DEFAULT_UNIT_IMAGE } from "@/lib/utils/constants";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";
import { SharedTransitionLink } from "@/components/shared/SharedTransitionLink";
import BookingTrigger from "@/components/layout/BookingTrigger";

export default function VehicleCard({
  unit,
  categoryName,
  priority = false,
  bookingPrefill = null,
  showHourly = false,
  cardRef = null,
}) {
  const { business } = useRental() || {};
  const href = `/kendaraan/${unit.slug || unit.unit_id}`;
  const isMotor = /motor/i.test(String(categoryName || ""));
  const waNumber = normalizeWhatsAppNumber(business?.wa_number);
  const businessName = business?.business_name || "admin";
  const waMessage = `Halo ${businessName}, saya ingin bertanya dan booking ${unit.unit_name}.`;
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`
    : "/hubungi-kami";

  return (
    <article
      ref={cardRef}
      className="bg-surface rounded-[18px] sm:rounded-[20px] p-3 sm:p-4 lg:p-5 border border-line hover:border-brand hover:shadow-lg transition flex flex-col card-shadow"
    >
      <SharedTransitionLink
        href={href}
        className="group flex flex-1 flex-col cursor-pointer rounded-xl sm:rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        <div
          className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl sm:rounded-2xl mb-3 sm:mb-4 ${
            isMotor ? "bg-black" : "bg-elevated"
          }`}
        >
          <Image
            src={unit.image_url || DEFAULT_UNIT_IMAGE}
            alt={unit.unit_name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`vt-shared-image h-full w-full transition duration-500 motion-reduce:transition-none ${
              isMotor
                ? "object-contain object-center group-hover:scale-[1.02]"
                : "object-cover object-center group-hover:scale-[1.03]"
            }`}
            style={{ viewTransitionName: `vehicle-${unit.unit_id}` }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-brand-fg shadow-lg transition duration-300 group-hover:scale-105 motion-reduce:transition-none">
              <Eye className="h-5 w-5" />
            </span>
          </div>
        </div>

        <div className="flex items-start justify-between gap-2 mb-2 sm:mb-3">
          <div className="min-w-0">
            <h2 className="line-clamp-2 break-words font-bold text-[15px] sm:text-base lg:text-lg text-ink leading-tight transition group-hover:text-brand-text">
              {unit.unit_name}
            </h2>
            <p className="text-[11px] sm:text-xs text-ink-muted mt-0.5">
              {categoryName}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="font-bold text-brand-text text-xs sm:text-sm lg:text-base whitespace-nowrap">
              {priceLabel(unit.price)}
            </div>
            {showHourly && Number(unit.hourly_price) > 0 && (
              <div className="text-[10px] sm:text-[11px] font-semibold text-ink-muted mt-0.5 whitespace-nowrap">
                {priceLabel(unit.hourly_price, "jam")}
              </div>
            )}
            {Number(unit.monthly_price) > 0 && (
              <div className="text-[10px] sm:text-[11px] font-semibold text-ink-muted mt-0.5 whitespace-nowrap">
                {priceLabel(unit.monthly_price, "bulan")}
              </div>
            )}
            {Number(unit.yearly_price) > 0 && (
              <div className="text-[10px] sm:text-[11px] font-semibold text-ink-muted mt-0.5 whitespace-nowrap">
                {priceLabel(unit.yearly_price, "tahun")}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-ink-muted py-2 sm:py-3 border-t border-line-subtle mb-3 sm:mb-4">
          <span className="inline-flex items-center gap-1">
            <Settings2 className="w-3.5 h-3.5 shrink-0" />
            {unit.transmission || "-"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Fuel className="w-3.5 h-3.5 shrink-0" />
            {unit.fuel || "-"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Snowflake className="w-3.5 h-3.5 shrink-0" />
            {acLabel(unit.ac)}
          </span>
        </div>
      </SharedTransitionLink>

      <div className="mt-auto grid grid-cols-2 gap-1.5 sm:gap-2">
        <BookingTrigger
          unitId={unit.unit_id}
          prefill={bookingPrefill || undefined}
          className="w-full min-h-10 px-1.5 sm:px-2 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-[11px] sm:text-xs lg:text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <CalendarPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="whitespace-nowrap">Pesan unit ini</span>
        </BookingTrigger>
        <a
          href={waUrl}
          {...(waNumber
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          aria-label={`Chat WhatsApp untuk ${unit.unit_name}`}
          className="w-full min-h-10 px-1.5 sm:px-2 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-[11px] sm:text-xs lg:text-sm transition flex items-center justify-center gap-1.5"
        >
          <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="whitespace-nowrap">WhatsApp</span>
        </a>
      </div>
    </article>
  );
}
