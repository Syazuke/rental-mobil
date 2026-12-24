"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, PhoneCall, ShieldCheck, X } from "lucide-react";
import { useRental } from "@/context/RentalContext";

export default function Navbar() {
  const pathname = usePathname();
  const { business, units } = useRental();
  const [open, setOpen] = useState(false);

  if (pathname?.startsWith("/admin")) return null;

  const firstUnitId = units.find((u) => u.active)?.unit_id || "UNT-001";
  const navLinks = [
    { href: "/", label: "Beranda" },
    { href: "/kendaraan", label: "Kendaraan" },
    { href: `/kendaraan/${firstUnitId}`, label: "Detail" },
    { href: "/tentang-kami", label: "Tentang Kami" },
    { href: "/hubungi-kami", label: "Hubungi Kami" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0b0b0d]/95 backdrop-blur border-b border-brand/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <img
            src="/images/logo-arshakarentcar.jpeg"
            alt="Logo cv.arshakarentcar"
            className="w-11 h-11 rounded-full object-cover ring-1 ring-brand/50 group-hover:ring-brand transition"
          />
          <div className="leading-tight">
            <div className="font-bold text-base text-zinc-100">{business.business_name}</div>
            <div className="text-[11px] text-brand hidden sm:block">Rental &amp; Booking System</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {navLinks.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href.split("/")[1] ? `/${link.href.split("/")[1]}` : link.href) &&
              !(link.label === "Kendaraan" && pathname?.startsWith("/kendaraan/"));
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`transition hover:text-brand ${active ? "text-brand font-bold" : "text-zinc-300"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href={`https://wa.me/${business.wa_number}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:flex items-center gap-2.5 group"
          >
            <div className="w-10 h-10 rounded-full bg-brand text-black flex items-center justify-center group-hover:bg-brand-hover transition">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div className="leading-tight text-xs">
              <div className="text-zinc-400">Butuh bantuan?</div>
              <div className="font-bold text-zinc-100">{business.phone}</div>
            </div>
          </a>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-soft text-brand border border-brand/30 hover:bg-brand hover:text-black text-xs sm:text-sm font-semibold transition"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin</span>
          </Link>

          <button
            onClick={() => setOpen((v) => !v)}
            className="md:hidden w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center text-zinc-200"
            aria-label="Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 bg-surface px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-200 hover:bg-brand-soft hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/admin"
            onClick={() => setOpen(false)}
            className="block px-3 py-2.5 rounded-xl text-sm font-semibold bg-brand-soft text-brand"
          >
            Admin Dashboard
          </Link>
        </div>
      )}
    </header>
  );
}
