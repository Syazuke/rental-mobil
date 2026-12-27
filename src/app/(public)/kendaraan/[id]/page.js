"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  CalendarPlus,
  Check,
  DoorOpen,
  Fuel,
  MessageCircle,
  Route,
  Settings2,
  Snowflake,
  Users,
} from "lucide-react";
import { useRental } from "@/context/RentalContext";
import { priceLabel } from "@/lib/utils/format";
import VehicleCard from "@/features/kendaraan/VehicleCard";
import { DetailSkeleton } from "@/components/ui/Skeletons";
import { SharedTransitionLink } from "@/components/shared/SharedTransitionLink";

export default function DetailKendaraanPage() {
  const { id } = useParams();
  const { business, units, getCategoryName, openBookingModal, loading } =
    useRental();
  const unit = units.find((u) => u.unit_id === id && u.active);
  const [mainImg, setMainImg] = useState({ id: null, src: null });

  if (loading) return <DetailSkeleton />;

  if (!unit)
    return <div className="p-12 text-center">Unit tidak ditemukan.</div>;

  const thumbs = unit.images?.includes(unit.image_url)
    ? unit.images
    : [unit.image_url];
  const shown = mainImg.id === id ? mainImg.src : unit.image_url;
  const others = units
    .filter((u) => u.active && u.unit_id !== unit.unit_id)
    .sort(
      (a, b) =>
        Number(b.category_id === unit.category_id) -
        Number(a.category_id === unit.category_id),
    )
    .slice(0, 3);
  const specs = [
    {
      icon: Settings2,
      label: "Transmisi",
      field: "transmission",
      value: unit.transmission,
    },
    { icon: Fuel, label: "Bahan Bakar", field: "fuel", value: unit.fuel },
    {
      icon: DoorOpen,
      label: "Pintu",
      field: "doors",
      value: `${unit.doors} Pintu`,
    },
    { icon: Snowflake, label: "AC", field: "ac", value: unit.ac },
    {
      icon: Users,
      label: "Kursi",
      field: "seats",
      value: `${unit.seats} Penumpang`,
    },
    {
      icon: Route,
      label: "Jarak Tempuh",
      field: "range_km",
      value: unit.range_km,
    },
  ].filter((spec) => unit[spec.field]);

  const waUrl = `https://wa.me/${business.wa_number}?text=${encodeURIComponent(
    `Halo ${business.business_name}, saya tertarik dengan unit ${unit.unit_name} . Apakah tersedia, dan berapa harga sewanya?`,
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-xs text-ink-muted mb-6 flex items-center gap-1.5">
        <SharedTransitionLink href="/" className="hover:text-brand-text">
          Beranda
        </SharedTransitionLink>
        <span>/</span>
        <SharedTransitionLink
          href="/kendaraan"
          className="hover:text-brand-text"
        >
          Kendaraan
        </SharedTransitionLink>
        <span>/</span>
        <span className="text-ink font-semibold">{unit.unit_name}</span>
      </div>

      <div className="mb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
          {unit.unit_name}
        </h1>
        <div className="flex items-baseline gap-1.5 mt-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-brand-text">
            {priceLabel(unit.price)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div>
            <div className="bg-surface rounded-[24px] overflow-hidden aspect-square mb-4 border border-line">
              <img
                src={shown}
                alt={unit.unit_name}
                className="vt-shared-image w-full h-full object-cover bg-surface"
                style={{ viewTransitionName: `vehicle-${unit.unit_id}` }}
              />
            </div>
            {thumbs.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {thumbs.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setMainImg({ id, src })}
                    className={`rounded-xl overflow-hidden aspect-square border-2 cursor-pointer ${src === shown ? "border-brand" : "border-transparent"} hover:border-brand transition`}
                  >
                    <img
                      src={src}
                      alt={`Galeri ${unit.unit_name}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {unit.features?.length > 0 && (
            <div className="bg-surface rounded-2xl p-5 border border-line">
              <h3 className="text-lg font-bold text-ink mb-4">
                Fitur Kendaraan
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {unit.features.map((f) => (
                  <div
                    key={f}
                    className="flex items-center gap-2.5 text-sm text-ink-secondary"
                  >
                    <span className="w-5 h-5 rounded-full bg-accent text-accent-fg flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 flex flex-col gap-6">
          <div>
            <h2 className="text-xl font-bold text-ink mb-4">
              {specs.length ? "Spesifikasi Teknis" : "Pemesanan"}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {specs.map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="bg-surface rounded-2xl p-4 border border-line"
                >
                  <Icon className="w-5 h-5 text-brand-text mb-3" />
                  <div className="text-xs font-bold text-ink">{label}</div>
                  <div className="text-xs text-ink-muted mt-0.5">{value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface rounded-2xl p-5 border border-line">
            <h3 className="font-bold text-sm text-ink mb-2">
              Deskripsi &amp; Ketentuan Sewa
            </h3>
            <p className="text-sm text-ink-muted leading-relaxed mb-3">
              {unit.description}
            </p>
            <div className="text-xs text-ink-muted space-y-1">
              {unit.service_type && (
                <div>
                  &bull; Jenis Layanan:{" "}
                  <strong className="text-ink-secondary">
                    {unit.service_type}
                  </strong>
                </div>
              )}
              <div>
                &bull; Ketentuan: KTP &amp; SIM sesuai jenis kendaraan untuk
                lepas kunci. BBM kembali sesuai posisi awal.
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => openBookingModal(unit.unit_id)}
              className="flex-1 py-3.5 px-6 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Ajukan sewa</span>
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3.5 px-6 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-sm transition flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Tanya via WA</span>
            </a>
          </div>
        </div>
      </div>

      <section className="mt-16">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">
            Kendaraan lainnya
          </h2>
          <SharedTransitionLink
            href="/kendaraan"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-brand-text"
          >
            <span>Lihat semua</span>
            <ArrowRight className="w-4 h-4" />
          </SharedTransitionLink>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {others.map((o) => (
            <VehicleCard
              key={o.unit_id}
              unit={o}
              categoryName={getCategoryName(o.category_id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
