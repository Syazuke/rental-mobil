"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Facebook, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { useRental } from "@/context/RentalContext";
import { BRAND_LOGO } from "@/lib/utils/constants";

function TikTokIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

const CONTACT_ITEMS = [
  { icon: MapPin, label: "Alamat", field: "address" },
  { icon: Mail, label: "Email", field: "email" },
  { icon: Phone, label: "Telepon / WhatsApp", field: "phone" },
];

const SOCIAL_LINKS = [
  {
    icon: Instagram,
    label: "Instagram",
    href: "https://www.instagram.com/rentalmobiltasik102?lqvp=MWMyOTE2N3U0YzB0bg==",
  },
  {
    icon: Facebook,
    label: "Facebook",
    href: "https://www.facebook.com/share/1PAvFWJ24J/",
  },
  {
    icon: TikTokIcon,
    label: "TikTok",
    href: "https://www.tiktok.com/@rental.cv.arshaka?_r=1&_t=ZS-9CXWqdpxmFj",
  },
];

export default function Footer({ canAccessDashboard = false }) {
  const pathname = usePathname();
  const { business, categories, openBookingModal } = useRental();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="bg-chrome border-t border-line pt-14 pb-8 mt-16 transition-colors">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-10 border-b border-line-subtle">
          <div className="flex items-center gap-3">
            <Image
              src={BRAND_LOGO}
              alt={`Logo ${business.business_name}`.trim()}
              width={44}
              height={44}
              className="w-11 h-11 rounded-full object-cover ring-1 ring-brand/60"
            />
            <span className="font-bold text-lg text-ink">
              {business.business_name}
            </span>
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
            <p className="text-sm text-ink-muted leading-relaxed mb-5">
              {business.description}
            </p>
            <div className="flex items-center gap-2.5">
              {SOCIAL_LINKS.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="w-8 h-8 rounded-full bg-elevated border border-line text-brand-text flex items-center justify-center hover:bg-brand hover:text-brand-fg hover:border-brand transition"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-bold text-sm text-ink mb-4">Tautan penting</h2>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link href="/tentang-kami" className="hover:text-brand-text">
                  Tentang kami
                </Link>
              </li>
              <li>
                <Link href="/hubungi-kami" className="hover:text-brand-text">
                  Hubungi kami
                </Link>
              </li>
              <li>
                <Link href="/kendaraan" className="hover:text-brand-text">
                  Katalog kendaraan
                </Link>
              </li>
              <li>
                <Link href="/#area-layanan" className="hover:text-brand-text">
                  Area layanan
                </Link>
              </li>
              <li>
                <Link href="/syarat-ketentuan" className="hover:text-brand-text">
                  Syarat &amp; ketentuan
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openBookingModal()}
                  className="hover:text-brand-text cursor-pointer"
                >
                  Formulir booking
                </button>
              </li>
              {canAccessDashboard && (
                <li>
                  <Link href="/admin" className="hover:text-brand-text">
                    Dashboard admin
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h2 className="font-bold text-sm text-ink mb-4">
              Kategori Kendaraan
            </h2>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              {categories.map((c) => (
                <li key={c.category_id}>
                  <Link
                    href={`/kendaraan?kategori=${c.category_id}`}
                    className="hover:text-brand-text"
                  >
                    {c.category_name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-line-subtle text-xs text-ink-subtle text-center">
          <span>
            &copy; 2026 {business.business_name}. Semua hak dilindungi.
          </span>
        </div>
      </div>
    </footer>
  );
}
