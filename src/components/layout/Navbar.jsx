"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Menu, PhoneCall, X } from "lucide-react";
import { useRental } from "@/context/RentalContext";
import { BRAND_LOGO } from "@/lib/utils/constants";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";
import ThemeToggle from "@/components/ui/ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/kendaraan", label: "Kendaraan" },
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/syarat-ketentuan", label: "Syarat" },
  { href: "/hubungi-kami", label: "Hubungi Kami" },
];

function isNavLinkActive(pathname, link) {
  if (link.href === "/") return pathname === "/";
  const section = link.href.split("/")[1];
  if (!pathname?.startsWith(section ? `/${section}` : link.href)) return false;
  return !(link.label === "Kendaraan" && pathname?.startsWith("/kendaraan/"));
}

export default function Navbar({ canAccessDashboard = false }) {
  const pathname = usePathname();
  const { business } = useRental();
  const [open, setOpen] = useState(false);
  const waNumber = normalizeWhatsAppNumber(business.wa_number);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-40 bg-chrome-blur backdrop-blur border-b border-line transition-colors">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group min-w-0">
          <Image
            src={BRAND_LOGO}
            alt={`Logo ${business.business_name}`.trim()}
            width={44}
            height={44}
            className="w-11 h-11 shrink-0 rounded-full object-cover ring-1 ring-brand/60 group-hover:ring-brand transition"
          />
          <div className="leading-tight min-w-0">
            <div className="font-bold text-sm sm:text-base text-ink line-clamp-2">
              {business.business_name}
            </div>
            <div className="text-[11px] text-brand-text hidden sm:block">
              {business.tagline || "Sewa Mobil & Motor"}
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {NAV_LINKS.map((link) => {
            const active = isNavLinkActive(pathname, link);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`transition hover:text-brand-text ${active ? "text-brand-text font-bold" : "text-ink-secondary"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {canAccessDashboard && (
            <Link
              href="/admin"
              title="Dashboard Admin"
              className="flex items-center gap-2 h-10 px-3 rounded-xl bg-brand text-brand-fg hover:bg-brand-hover transition text-xs font-semibold"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          )}

          <ThemeToggle />

          {waNumber && (
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:flex items-center gap-2.5 group"
            >
              <div className="w-10 h-10 rounded-full bg-brand text-brand-fg flex items-center justify-center group-hover:bg-brand-hover transition">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div className="leading-tight text-xs">
                <div className="text-ink-muted">Butuh bantuan?</div>
                <div className="font-bold text-ink">{business.phone || business.wa_number}</div>
              </div>
            </a>
          )}

          <button
            onClick={() => setOpen((v) => !v)}
            className="md:hidden w-10 h-10 rounded-xl border border-line flex items-center justify-center text-ink"
            aria-label="Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-line bg-surface px-4 py-3 space-y-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-ink-secondary hover:bg-brand-soft hover:text-brand-text"
            >
              {link.label}
            </Link>
          ))}
          {canAccessDashboard && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold bg-brand-soft text-brand-text"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard Admin
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
