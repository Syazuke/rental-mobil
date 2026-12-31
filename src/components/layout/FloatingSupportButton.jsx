"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useRental } from "@/context/RentalContext";

export function FloatingSupportButton({
  title = "Butuh bantuan?",
  actionLabel = "Hubungi kami",
  panelTitle = "Ada yang bisa kami bantu?",
  panelSubtitle = "Konsultasikan kebutuhan sewa kendaraan Anda langsung dengan tim kami.",
  bookingLabel = "Booking Sekarang",
  bookingSublabel = "Jadwalkan perjalanan Anda",
}) {
  const { openBookingModal, business } = useRental();
  const [isOpen, setIsOpen] = useState(false);
  const isAdmin = usePathname()?.startsWith("/admin");
  const containerRef = useRef(null);
  const brandName = business?.business_name || "";
  const waNumber = String(business?.wa_number || "").replace(/[^0-9]/g, "");
  const waIntl = waNumber.startsWith("0") ? `62${waNumber.slice(1)}` : waNumber;
  const phoneNumber = String(business?.phone || "").replace(/[^0-9+]/g, "");
  const whatsappNumber = business?.wa_number || "-";
  const displayPhone = business?.phone || "-";
  const whatsappHref = waIntl ? `https://wa.me/${waIntl}` : "#";
  const phoneHref = phoneNumber ? `tel:${phoneNumber}` : "#";

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleOpenBooking = () => {
    setIsOpen(false);
    openBookingModal();
  };

  if (isAdmin) return null;

  return (
    <div
      ref={containerRef}
      className="fixed bottom-24 right-4 z-50 flex flex-col items-end gap-4 lg:bottom-6 lg:right-6"
    >
      {isOpen && (
        <div className="w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-surface card-shadow transition-all duration-200 ease-out">
          <div className="about-dark-surface border-b border-line-subtle px-5 py-6">
            <div className="mb-3 flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand" />
              </span>
              <span className="text-xs font-semibold tracking-widest text-[#f5f2e9] uppercase">
                {brandName}
              </span>
            </div>
            <h3 className="font-display text-2xl font-semibold leading-tight text-[#f5f2e9]">
              {panelTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#e2d8ba]/85">
              {panelSubtitle}
            </p>
          </div>

          <div className="flex flex-col divide-y divide-line-subtle bg-surface p-2">
            <button
              type="button"
              onClick={handleOpenBooking}
              className="group flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3 py-3 text-left transition-colors hover:bg-hover"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-brand-fg">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                  <line x1="16" x2="16" y1="2" y2="6" />
                  <line x1="8" x2="8" y1="2" y2="6" />
                  <line x1="3" x2="21" y1="10" y2="10" />
                  <path d="m9 16 2 2 4-4" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-ink-muted">{bookingSublabel}</p>
                <p className="truncate text-sm font-bold text-ink">
                  {bookingLabel}
                </p>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 shrink-0 text-brand-text transition-transform duration-200 group-hover:translate-x-0.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-3.5 rounded-xl px-3 py-3 transition-colors hover:bg-hover"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-brand-soft text-brand-text">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-ink-muted">Chat WhatsApp</p>
                <p className="truncate text-sm font-bold text-ink">
                  {whatsappNumber}
                </p>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 shrink-0 text-brand-text transition-transform duration-200 group-hover:translate-x-0.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>

            <a
              href={phoneHref}
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-3.5 rounded-xl px-3 py-3 transition-colors hover:bg-hover"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-elevated text-brand-text">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-ink-muted">Call Center</p>
                <p className="truncate text-sm font-bold text-ink">
                  {displayPhone}
                </p>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 shrink-0 text-brand-text transition-transform duration-200 group-hover:translate-x-0.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      )}

      <div className="flex items-center gap-4">
        {!isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="group relative hidden sm:flex cursor-pointer flex-col items-start gap-1 rounded-2xl border border-line bg-surface px-4 py-3 text-left card-shadow transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong"
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand" />
              </span>
              <span className="whitespace-nowrap text-sm font-semibold text-ink">
                {title}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-text transition-colors group-hover:text-brand-hover">
              {actionLabel}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </span>

            <span className="absolute -right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-r border-t border-line bg-surface transition-colors group-hover:border-line-strong" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Tutup menu bantuan" : title}
          className="group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-brand text-brand-fg card-shadow ring-4 ring-brand/15 transition-all duration-200 hover:bg-brand-hover hover:ring-brand/25 active:scale-95"
        >
          {isOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-7 w-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
            </svg>
          )}

          <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-canvas bg-chrome text-brand-text shadow-sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}
