"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CarFront, Facebook, Instagram, Mail, MapPin, Phone, Play, Smartphone, Youtube } from "lucide-react";
import { useRental } from "@/context/RentalContext";

export default function Footer() {
  const pathname = usePathname();
  const { business, categories, openBookingModal, showToast } = useRental();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="bg-white border-t border-gray-100 pt-14 pb-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-10 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center">
              <CarFront className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg text-gray-900">{business.business_name}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="text-xs leading-snug">
              <div className="text-gray-500">Alamat</div>
              <div className="font-semibold text-gray-900">{business.address}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="text-xs leading-snug">
              <div className="text-gray-500">Email</div>
              <div className="font-semibold text-gray-900">{business.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div className="text-xs leading-snug">
              <div className="text-gray-500">Telepon / WhatsApp</div>
              <div className="font-semibold text-gray-900">{business.phone}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 py-10">
          <div>
            <p className="text-sm text-gray-600 leading-relaxed mb-5">{business.description}</p>
            <div className="flex items-center gap-2.5">
              <button onClick={() => showToast("Membuka Instagram resmi Sewa Mobil", "info")} className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center hover:bg-brand transition"><Instagram className="w-4 h-4" /></button>
              <button onClick={() => showToast("Membuka Facebook resmi Sewa Mobil", "info")} className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center hover:bg-brand transition"><Facebook className="w-4 h-4" /></button>
              <button onClick={() => showToast("Membuka YouTube resmi Sewa Mobil", "info")} className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center hover:bg-brand transition"><Youtube className="w-4 h-4" /></button>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-sm text-gray-900 mb-4">Tautan penting</h4>
            <ul className="space-y-2.5 text-sm text-gray-600">
              <li><Link href="/tentang-kami" className="hover:text-brand">Tentang kami</Link></li>
              <li><Link href="/hubungi-kami" className="hover:text-brand">Hubungi kami</Link></li>
              <li><Link href="/kendaraan" className="hover:text-brand">Katalog kendaraan</Link></li>
              <li><button onClick={() => openBookingModal()} className="hover:text-brand">Formulir booking</button></li>
              <li><Link href="/admin" className="hover:text-brand">Dashboard admin</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm text-gray-900 mb-4">Kategori Kendaraan</h4>
            <ul className="space-y-2.5 text-sm text-gray-600">
              {categories.map((c) => (
                <li key={c.category_id}>
                  <Link href={`/kendaraan?kategori=${c.category_id}`} className="hover:text-brand">
                    {c.category_name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm text-gray-900 mb-4">Pesan via Aplikasi</h4>
            <div className="space-y-2.5">
              <button onClick={() => showToast("Aplikasi mobile tersedia di Versi 2 (MVP berbasis Web)", "info")} className="w-full max-w-[190px] flex items-center gap-3 px-4 py-2.5 rounded-xl bg-black text-white hover:bg-gray-800 transition text-left">
                <Smartphone className="w-5 h-5 shrink-0" />
                <div className="leading-tight"><div className="text-[10px] text-gray-300">Download di</div><div className="text-xs font-semibold">App Store</div></div>
              </button>
              <button onClick={() => showToast("Aplikasi mobile tersedia di Versi 2 (MVP berbasis Web)", "info")} className="w-full max-w-[190px] flex items-center gap-3 px-4 py-2.5 rounded-xl bg-black text-white hover:bg-gray-800 transition text-left">
                <Play className="w-5 h-5 shrink-0" />
                <div className="leading-tight"><div className="text-[10px] text-gray-300">Temukan di</div><div className="text-xs font-semibold">Google Play</div></div>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <span>&copy; 2026 {business.business_name}. Next.js + TailwindCSS + Supabase.</span>
          <span>Draft SRS v1.0 &bull; MVP Demo</span>
        </div>
      </div>
    </footer>
  );
}
