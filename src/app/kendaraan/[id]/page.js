"use client";

import Link from "next/link";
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
import { formatRupiah } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import VehicleCard from "@/components/VehicleCard";

export default function DetailKendaraanPage() {
  const { id } = useParams();
  const { business, units, getCategoryName, openBookingModal } = useRental();
  const unit = units.find((u) => u.unit_id === id) || units[0];
  const [mainImg, setMainImg] = useState(null);

  if (!unit) return <div className="p-12 text-center">Unit tidak ditemukan.</div>;

  const thumbs = [unit.image_url, "/images/mercedes-sedan.jpg", "/images/porsche-suv.jpg"];
  const others = units.filter((u) => u.active && u.unit_id !== unit.unit_id).slice(0, 3);
  const specs = [
    { icon: Settings2, label: "Transmisi", value: unit.transmission },
    { icon: Fuel, label: "Bahan Bakar", value: unit.fuel },
    { icon: DoorOpen, label: "Pintu", value: `${unit.doors} Pintu` },
    { icon: Snowflake, label: "AC", value: unit.ac },
    { icon: Users, label: "Kursi", value: `${unit.seats} Penumpang` },
    { icon: Route, label: "Jarak Tempuh", value: unit.range_km },
  ];

  const waUrl = `https://wa.me/${business.wa_number}?text=${encodeURIComponent(
    `Halo ${business.business_name}, saya tertarik dengan unit ${unit.unit_name} (${formatRupiah(unit.price)}/hari). Apakah tersedia?`
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-xs text-gray-500 mb-6 flex items-center gap-1.5">
        <Link href="/" className="hover:text-brand">Beranda</Link>
        <span>/</span>
        <Link href="/kendaraan" className="hover:text-brand">Kendaraan</Link>
        <span>/</span>
        <span className="text-gray-900 font-semibold">{unit.unit_name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">{unit.unit_name}</h1>
            <StatusBadge status={unit.availability_status} />
          </div>
          <div className="flex items-baseline gap-1.5 mb-6">
            <span className="text-2xl sm:text-3xl font-extrabold text-brand">{formatRupiah(unit.price)}</span>
            <span className="text-sm text-gray-500">/ hari</span>
          </div>
          <div className="bg-surface rounded-[24px] overflow-hidden aspect-[4/3] mb-4 border border-gray-100">
            <img src={mainImg || unit.image_url} alt={unit.unit_name} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-3 gap-3 mb-6">
            {thumbs.map((src, i) => (
              <button
                key={i}
                onClick={() => setMainImg(src)}
                className="rounded-xl overflow-hidden aspect-[4/3] border-2 border-transparent hover:border-brand transition"
              >
                <img src={src} alt={`Galeri ${unit.unit_name}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="bg-surface rounded-2xl p-5 border border-gray-100">
            <h3 className="font-bold text-sm text-gray-900 mb-2">Deskripsi &amp; Ketentuan Sewa</h3>
            <p className="text-sm text-gray-600 leading-relaxed mb-3">{unit.description}</p>
            <div className="text-xs text-gray-500 space-y-1">
              <div>&bull; Jenis Layanan: <strong className="text-gray-800">{unit.service_type}</strong></div>
              <div>&bull; Ketentuan: KTP &amp; SIM A aktif untuk lepas kunci. BBM kembali sesuai posisi awal.</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Spesifikasi Teknis</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mb-6">
            {specs.map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-surface rounded-2xl p-4 border border-gray-100">
                <Icon className="w-5 h-5 text-gray-700 mb-3" />
                <div className="text-xs font-bold text-gray-900">{label}</div>
                <div className="text-xs text-gray-500 mt-0.5">{value}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <button
              onClick={() => openBookingModal(unit.unit_id)}
              className="flex-1 py-3.5 px-6 rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-sm transition flex items-center justify-center gap-2"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Sewa mobil ini</span>
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Tanya via WA</span>
            </a>
          </div>

          <h3 className="text-lg font-bold text-gray-900 mb-4">Fitur Mobil</h3>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {(unit.features || []).map((f) => (
              <div key={f} className="flex items-center gap-2.5 text-sm text-gray-700">
                <span className="w-5 h-5 rounded-full bg-brand text-white flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-16">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Mobil lainnya</h2>
          <Link href="/kendaraan" className="inline-flex items-center gap-1.5 text-sm font-bold hover:text-brand">
            <span>Lihat semua</span><ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {others.map((o) => (
            <VehicleCard key={o.unit_id} unit={o} categoryName={getCategoryName(o.category_id)} />
          ))}
        </div>
      </section>
    </div>
  );
}
