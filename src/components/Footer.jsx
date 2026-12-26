"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { useRental } from "@/context/RentalContext";
import { BRAND_LOGO, BRAND_NAME } from "@/lib/constants";

const CONTACT_ITEMS = [
  { icon: MapPin, label: "Alamat", field: "address" },
  { icon: Mail, label: "Email", field: "email" },
  { icon: Phone, label: "Telepon / WhatsApp", field: "phone" },
];

const SOCIAL_LINKS = [
  { icon: Instagram, label: "Instagram" },
  { icon: Facebook, label: "Facebook" },
  { icon: Youtube, label: "YouTube" },
];

export default function Footer() {
  const pathname = usePathname();
  const { business, categories, openBookingModal, showToast } = useRental();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="bg-chrome border-t border-line pt-14 pb-8 mt-16 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-10 border-b border-line-subtle">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_LOGO}
              alt="Logo cv.arshakarentcar"
              className="w-11 h-11 rounded-full object-cover ring-1 ring-brand/60"
            />
            <span className="font-bold text-lg text-ink">{business.business_name}</span>
          </div>
          {CONTACT_ITEMS.map(({ icon: Icon, label, field }) => (
            <div key={field} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand text-brand-fg flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-xs leading-snug">
                <div className="text-ink-muted">{label}</div>
                <div className="font-semibold text-ink">{business[field]}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10">
          <div>
            <p className="text-sm text-ink-muted leading-relaxed mb-5">{business.description}</p>
            <div className="flex items-center gap-2.5">
              {SOCIAL_LINKS.map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  onClick={() => showToast(`Membuka ${label} resmi ${BRAND_NAME}`, "info")}
                  className="w-8 h-8 rounded-full bg-elevated border border-line text-brand-text flex items-center justify-center hover:bg-brand hover:text-brand-fg hover:border-brand transition cursor-pointer"
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-bold text-sm text-ink mb-4">Tautan penting</h4>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li><Link href="/tentang-kami" className="hover:text-brand-text">Tentang kami</Link></li>
              <li><Link href="/hubungi-kami" className="hover:text-brand-text">Hubungi kami</Link></li>
              <li><Link href="/kendaraan" className="hover:text-brand-text">Katalog kendaraan</Link></li>
              <li><button onClick={() => openBookingModal()} className="hover:text-brand-text cursor-pointer">Formulir booking</button></li>
              <li><Link href="/admin" className="hover:text-brand-text">Dashboard admin</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm text-ink mb-4">Kategori Kendaraan</h4>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              {categories.map((c) => (
                <li key={c.category_id}>
                  <Link href={`/kendaraan?kategori=${c.category_id}`} className="hover:text-brand-text">
                    {c.category_name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-line-subtle text-xs text-ink-subtle text-center">
          <span>&copy; 2026 {business.business_name}. Semua hak dilindungi.</span>
        </div>
      </div>
    </footer>
  );
}
