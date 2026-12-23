"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { FAQS, TESTIMONIALS } from "@/lib/mockData";
import { useRental } from "@/context/RentalContext";

export default function TentangKamiPage() {
  const { business, units, openBookingModal } = useRental();
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">Tentang Kami</h1>
        <p className="text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">Beranda</Link> / <span className="text-gray-900 font-semibold">Tentang Kami</span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
        <div className="lg:col-span-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-gray-900">Setiap perjalanan terasa istimewa</h2>
        </div>
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div><h3 className="font-bold mb-1">Beragam Merek</h3><p className="text-sm text-gray-600">Pilih dari berbagai merek dan jenis mobil sesuai kebutuhan perjalanan Anda.</p></div>
          <div><h3 className="font-bold mb-1">Dukungan Pelanggan</h3><p className="text-sm text-gray-600">Tim kami siap membantu sebelum dan selama masa sewa melalui WhatsApp.</p></div>
          <div><h3 className="font-bold mb-1">Bebas Memilih</h3><p className="text-sm text-gray-600">Tersedia opsi lepas kunci maupun dengan pengemudi berpengalaman.</p></div>
          <div><h3 className="font-bold mb-1">Fleksibel Di Perjalanan</h3><p className="text-sm text-gray-600">Sesuaikan waktu dan lokasi pengambilan maupun pengembalian unit.</p></div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center py-8 border-y border-gray-100 mb-14">
        <div><div className="text-4xl font-extrabold text-brand">20 rb+</div><div className="text-sm text-gray-600 mt-1">Pelanggan puas</div></div>
        <div><div className="text-4xl font-extrabold text-brand">{units.length * 10}+</div><div className="text-sm text-gray-600 mt-1">Armada terawat</div></div>
        <div><div className="text-4xl font-extrabold text-brand">10+</div><div className="text-sm text-gray-600 mt-1">Tahun pengalaman</div></div>
      </div>

      <section className="mb-14">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center mb-8">Ulasan pelanggan</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="rounded-[24px] overflow-hidden border border-gray-100 bg-surface flex flex-col">
              <div className="p-6 flex-1">
                <div className="text-brand text-4xl font-serif leading-none mb-2">&ldquo;</div>
                <p className="text-sm text-gray-700 leading-relaxed">{t.quote}</p>
              </div>
              <div className="bg-brand text-white p-5 text-center">
                <div className="font-bold text-sm">{t.name}</div>
                <div className="text-xs text-white/75">{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto mb-14">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center mb-8">Tanya jawab sewa mobil</h2>
        <div className="space-y-3">
          {FAQS.map((f, idx) => {
            const open = openIdx === idx;
            return (
              <div key={f.q} className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
                <button onClick={() => setOpenIdx(open ? -1 : idx)} className="w-full px-5 py-4 flex items-center justify-between text-left font-bold text-sm text-gray-900">
                  <span>{f.q}</span>
                  {open ? <ChevronUp className="w-4 h-4 text-gray-500 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-500 shrink-0" />}
                </button>
                {open && <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">{f.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      <div className="hero-pattern rounded-[32px] p-8 sm:p-12 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold mb-1">Sedang mencari mobil?</h2>
          <p className="text-xl font-bold text-accent mb-2">{business.phone}</p>
          <p className="text-sm text-white/80">Hubungi tim kami untuk menemukan mobil yang sesuai dengan kebutuhan perjalanan Anda.</p>
        </div>
        <button onClick={() => openBookingModal()} className="px-7 py-3.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-sm shrink-0">
          Pesan sekarang
        </button>
      </div>
    </div>
  );
}
