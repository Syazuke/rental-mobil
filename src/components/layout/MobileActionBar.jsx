"use client";

import { MessageCircle, ReceiptText } from "lucide-react";
import { usePathname } from "next/navigation";
import { useRental } from "@/context/RentalContext";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";

export function MobileActionBar() {
  const pathname = usePathname();
  const { business, units, openBookingModal } = useRental();

  if (pathname?.startsWith("/admin")) return null;

  const waNumber = normalizeWhatsAppNumber(business?.wa_number);
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Halo ${business.business_name || ""}, saya ingin bertanya tentang sewa kendaraan.`,
      )}`
    : "";

  function handleCheckPrice() {
    const match = pathname?.match(/^\/kendaraan\/([^/]+)/);
    const key = match ? decodeURIComponent(match[1]) : "";
    const currentUnit = key
      ? units.find((u) => u.slug === key || u.unit_id === key)
      : null;
    openBookingModal(currentUnit?.unit_id || null);
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-chrome-blur backdrop-blur px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden">
      <div className="mx-auto flex max-w-lg items-center gap-2.5">
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg px-4 py-3 text-sm font-bold transition"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </a>
        ) : null}
        <button
          type="button"
          onClick={handleCheckPrice}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg px-4 py-3 text-sm font-bold transition cursor-pointer"
        >
          <ReceiptText className="w-4 h-4" />
          Cek harga
        </button>
      </div>
    </div>
  );
}
