"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { useRental } from "@/context/RentalContext";

export default function Footer() {
  const pathname = usePathname();
  const { business, categories, openBookingModal, showToast } = useRental();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="bg-[#0b0b0d] border-t border-brand/20 pt-14 pb-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-10 border-b border-white/10">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-arshakarentcar.jpeg"
              alt="Logo cv.arshakarentcar"
              className="w-11 h-11 rounded-full object-cover ring-1 ring-brand/50"
            />
            <span className="font-bold text-lg text-zinc-100">{business.business_name}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand text-black flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="text-xs leading-snug">
              <div className="text-zinc-400">Alamat</div>
              <div className="font-semibold text-zinc-100">{business.address}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand text-black flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="text-xs leading-snug">
              <div className="text-zinc-400">Email</div>
              <div className="font-semibold text-zinc-100">{business.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand text-black flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div className="text-xs leading-snug">
              <div className="text-zinc-400">Telepon / WhatsApp</div>
              <div className="font-semibold text-zinc-100">{business.phone}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10">
          <div>
            <p className="text-sm text-zinc-400 leading-relaxed mb-5">{business.description}</p>
            <div className="flex items-center gap-2.5">
              <button onClick={() => showToast("Membuka Instagram resmi cv.arshakarentcar", "info")} className="w-8 h-8 rounded-full bg-black border border-brand/30 text-brand flex items-center justify-center hover:bg-brand hover:text-black transition"><Instagram className="w-4 h-4" /></button>
              <button onClick={() => showToast("Membuka Facebook resmi cv.arshakarentcar", "info")} className="w-8 h-8 rounded-full bg-black border border-brand/30 text-brand flex items-center justify-center hover:bg-brand hover:text-black transition"><Facebook className="w-4 h-4" /></button>
              <button onClick={() => showToast("Membuka YouTube resmi cv.arshakarentcar", "info")} className="w-8 h-8 rounded-full bg-black border border-brand/30 text-brand flex items-center justify-center hover:bg-brand hover:text-black transition"><Youtube className="w-4 h-4" /></button>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-sm text-zinc-100 mb-4">Tautan penting</h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li><Link href="/tentang-kami" className="hover:text-brand">Tentang kami</Link></li>
              <li><Link href="/hubungi-kami" className="hover:text-brand">Hubungi kami</Link></li>
              <li><Link href="/kendaraan" className="hover:text-brand">Katalog kendaraan</Link></li>
              <li><button onClick={() => openBookingModal()} className="hover:text-brand">Formulir booking</button></li>
              <li><Link href="/admin" className="hover:text-brand">Dashboard admin</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm text-zinc-100 mb-4">Kategori Kendaraan</h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              {categories.map((c) => (
                <li key={c.category_id}>
                  <Link href={`/kendaraan?kategori=${c.category_id}`} className="hover:text-brand">
                    {c.category_name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        <div className="pt-6 border-t border-white/10 text-xs text-zinc-500 text-center">
          <span>&copy; 2026 {business.business_name}. Semua hak dilindungi.</span>
        </div>
      </div>
    </footer>
  );
}
