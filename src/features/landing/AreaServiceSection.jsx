"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPinned } from "lucide-react";
import { useRental } from "@/context/RentalContext";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";
import { todayISO } from "@/lib/utils/format";

const QUICK_CITIES = ["Bandung", "Garut", "Ciamis", "Jakarta"];

const STEPS = [
  {
    title: "Kirim kota & jadwal",
    description: "Lewat form ini, langsung ke WhatsApp admin.",
  },
  {
    title: "Terima konfirmasi",
    description: "Admin mengabari unit yang tersedia dan harganya.",
  },
  {
    title: "Mobil diantar",
    description: "Ke lokasi yang Anda tentukan.",
  },
];

const FIELD_CLASS =
  "w-full min-h-11 rounded-xl border border-line bg-elevated px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30";

export default function AreaServiceSection({ areaPages = [] }) {
  const { business = {} } = useRental();
  const [city, setCity] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState("");

  const minDate = useMemo(() => todayISO(), []);
  const endMinDate = startDate && startDate > minDate ? startDate : minDate;

  function handleStartDate(value) {
    setStartDate(value);
    setError("");
    if (value && endDate && endDate < value) setEndDate(value);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const cleanCity = city.trim();
    if (!cleanCity) {
      setError("Kota Anda wajib diisi.");
      return;
    }
    if (!startDate || !endDate) {
      setError("Tanggal sewa dan tanggal kembali wajib diisi.");
      return;
    }
    if (startDate < minDate) {
      setError("Tanggal sewa tidak boleh lebih awal dari hari ini.");
      return;
    }
    if (endDate < startDate) {
      setError("Tanggal kembali tidak boleh lebih awal dari tanggal sewa.");
      return;
    }

    const businessName = String(business.business_name || "").trim();
    const greeting = businessName ? `Halo ${businessName}` : "Halo";
    const message = `${greeting}, saya butuh mobil di ${cleanCity} dari ${startDate} sampai ${endDate}. Apakah tersedia?`;
    const number = normalizeWhatsAppNumber(business.wa_number);
    if (!number) {
      window.location.href = "/hubungi-kami";
      return;
    }
    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <section
      id="layanan-area"
      aria-labelledby="layanan-area-heading"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4"
    >
      <div className="rounded-[32px] border border-line bg-surface card-shadow p-6 sm:p-10 lg:p-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2
              id="layanan-area-heading"
              className="text-3xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]"
            >
              Butuh mobil di luar Tasikmalaya?
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
              Beri tahu kota dan jadwal Anda. Admin kami akan cek ketersediaan
              dan mengatur pengantarannya.
            </p>

            <ol className="mt-8 space-y-5">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-extrabold text-brand-fg">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-ink sm:text-base">
                      {step.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[28px] bg-[#070708] p-3 sm:p-4 lg:p-5">
            <form
              onSubmit={handleSubmit}
              className="rounded-[20px] border border-white/10 bg-surface p-5 text-ink sm:p-6"
            >
              <div>
                <label
                  htmlFor="area-city"
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Kota Anda
                </label>
                <input
                  id="area-city"
                  type="text"
                  required
                  value={city}
                  onChange={(event) => {
                    setCity(event.target.value);
                    setError("");
                  }}
                  placeholder="Contoh: Bandung"
                  className={FIELD_CLASS}
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {QUICK_CITIES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setCity(item);
                        setError("");
                      }}
                      aria-pressed={city === item}
                      className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                        city === item
                          ? "border-brand bg-brand text-brand-fg"
                          : "border-line bg-surface text-ink hover:border-brand hover:bg-brand-soft"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="area-start-date"
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Tanggal sewa
                </label>
                <input
                  id="area-start-date"
                  type="date"
                  required
                  min={minDate}
                  value={startDate}
                  onChange={(event) => handleStartDate(event.target.value)}
                  className={FIELD_CLASS}
                />
              </div>

              <div className="mt-4">
                <label
                  htmlFor="area-end-date"
                  className="mb-1.5 block text-sm font-semibold text-ink"
                >
                  Tanggal kembali
                </label>
                <input
                  id="area-end-date"
                  type="date"
                  required
                  min={endMinDate}
                  value={endDate}
                  onChange={(event) => {
                    setEndDate(event.target.value);
                    setError("");
                  }}
                  className={FIELD_CLASS}
                />
              </div>

              {error && (
                <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-5 min-h-12 w-full rounded-xl bg-brand px-5 py-3 text-sm font-bold text-brand-fg transition hover:bg-brand-hover cursor-pointer sm:text-base"
              >
                Tanya ketersediaan
              </button>
            </form>

            <p className="mt-4 px-2 text-center text-xs leading-relaxed text-white/80 sm:text-sm">
              Ketersediaan dan harga dikonfirmasi oleh admin.
            </p>
          </div>
        </div>
      </div>

      {areaPages.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
          {areaPages.map((page) => (
            <Link
              key={page.area_id}
              href={`/area/${page.slug}`}
              className="inline-flex items-center gap-1.5 font-semibold text-ink-muted transition hover:text-brand-text"
            >
              <MapPinned className="h-3.5 w-3.5 shrink-0" />
              {page.title || page.area_name}
            </Link>
          ))}
          <Link
            href="/area"
            className="inline-flex items-center gap-1 font-bold text-ink transition hover:text-brand-text"
          >
            Semua area
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {areaPages.length === 0 && (
        <div className="mt-5 text-xs">
          <Link
            href="/area"
            className="inline-flex items-center gap-1 font-bold text-ink transition hover:text-brand-text"
          >
            Semua area
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}
