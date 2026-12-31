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
  const waNumber = normalizeWhatsAppNumber(business?.wa_number);
  const businessName = business?.business_name || "admin";
  const waMessage = `Halo ${businessName}, saya ingin bertanya dan booking ${unit.unit_name}.`;
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`
    : "/hubungi-kami";

  return (
    <article
      ref={cardRef}
      className="bg-surface rounded-[20px] p-5 border border-line hover:border-brand hover:shadow-lg transition flex flex-col card-shadow"
    >
      <SharedTransitionLink
        href={href}
        className="group flex flex-1 flex-col cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        <div className="relative bg-elevated rounded-2xl overflow-hidden aspect-square mb-4 block">
          <Image
            src={unit.image_url || DEFAULT_UNIT_IMAGE}
            alt={unit.unit_name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="vt-shared-image object-cover transition duration-500 group-hover:scale-105"
            style={{ viewTransitionName: `vehicle-${unit.unit_id}` }}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/75 via-black/20 to-transparent px-3 pb-3 pt-12">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/70 px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-sm transition duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-brand-fg">
              <Eye className="h-3.5 w-3.5 shrink-0" />
              Klik gambar untuk lihat detail
            </span>
          </div>
        </div>

        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h2 className="font-bold text-lg text-ink leading-tight transition group-hover:text-brand-text">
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
            {Number(unit.monthly_price) > 0 && (
              <div className="text-[11px] font-semibold text-ink-muted mt-0.5">
                {priceLabel(unit.monthly_price, "bulan")}
              </div>
            )}
            {Number(unit.yearly_price) > 0 && (
              <div className="text-[11px] font-semibold text-ink-muted mt-0.5">
                {priceLabel(unit.yearly_price, "tahun")}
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
      </SharedTransitionLink>

      <div className="mt-auto grid grid-cols-2 gap-2">
        <BookingTrigger
          unitId={unit.unit_id}
          prefill={bookingPrefill || undefined}
          className="w-full px-2.5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4 shrink-0" />
          <span>Pesan unit ini</span>
        </BookingTrigger>
        <a
          href={waUrl}
          {...(waNumber
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          aria-label={`Chat WhatsApp untuk ${unit.unit_name}`}
          className="w-full px-2.5 py-3 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-1.5"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>WhatsApp</span>
        </a>
      </div>
    </article>
  );
}
