"use client";

import { useState } from "react";
import Link from "next/link";
import { Ellipsis, ExternalLink, LogOut, X } from "lucide-react";

const PRIMARY = {
  owner: ["overview", "bookings", "finance", "transactions"],
  admin: ["overview", "bookings", "transactions", "bills"],
};

export default function MobileNav({ items, tab, onSelectTab, alertCount, onLogout }) {
  const [open, setOpen] = useState(false);
  const role = items.some((item) => item.id === "finance") ? "owner" : "admin";
  const main = PRIMARY[role].map((id) => items.find((item) => item.id === id)).filter(Boolean);
  const rest = items.filter((item) => !main.includes(item));
  const choose = (id) => {
    setOpen(false);
    onSelectTab(id);
    window.scrollTo(0, 0);
  };
  const cell = (active) => `relative min-w-0 flex flex-col items-center gap-1 py-2 text-[11px] cursor-pointer ${active ? "text-brand-text font-bold" : "text-ink-muted font-medium"}`;
  const row = "flex items-center gap-3 rounded-xl border border-line px-3 py-3 text-sm text-left cursor-pointer";

  return (
    <div className="lg:hidden">
      {open && (
        <div className="fixed inset-0 z-40 bg-overlay" onClick={() => setOpen(false)}>
          <div className="absolute inset-x-0 bottom-16 bg-surface border-t border-line rounded-t-2xl p-3 grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
            {rest.map(({ id, icon: Icon, shortLabel }) => (
              <button key={id} type="button" onClick={() => choose(id)} className={`${row} ${tab === id ? "bg-brand text-brand-fg font-bold" : "text-ink"}`}>
                <Icon className="w-5 h-5 shrink-0" /> {shortLabel}
              </button>
            ))}
            <Link href="/" className={`${row} text-ink`}>
              <ExternalLink className="w-5 h-5 shrink-0" /> Website
            </Link>
            <button type="button" onClick={onLogout} className={`${row} text-danger-text`}>
              <LogOut className="w-5 h-5 shrink-0" /> Keluar
            </button>
          </div>
        </div>
      )}
      <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-40 h-16 grid grid-cols-5 bg-chrome border-t border-line">
        {main.map(({ id, icon: Icon, shortLabel }) => (
          <button key={id} type="button" onClick={() => choose(id)} aria-current={tab === id ? "page" : undefined} className={cell(tab === id && !open)}>
            <Icon className="w-5 h-5" />
            <span className="max-w-full truncate">{shortLabel}</span>
            {id === "bookings" && alertCount > 0 && <span className="absolute top-1 left-1/2 ml-2 min-w-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold">{alertCount}</span>}
          </button>
        ))}
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={cell(open || rest.some((item) => item.id === tab))}>
          {open ? <X className="w-5 h-5" /> : <Ellipsis className="w-5 h-5" />}
          <span>Lainnya</span>
        </button>
      </nav>
    </div>
  );
}
