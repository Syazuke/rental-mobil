"use client";

import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { BRAND_LOGO } from "@/lib/constants";
import ThemeToggle from "@/components/ThemeToggle";
import { ADMIN_NAV_ITEMS } from "./adminConfig";

export default function AdminSidebar({ business, tab, onSelectTab, pendingCount, overdueCount, onLogout }) {
  return (
    <aside className="lg:w-max lg:min-w-64 bg-chrome border-b lg:border-b-0 lg:border-r border-line text-ink flex flex-col shrink-0 transition-colors">
      <div className="p-5 flex items-center gap-2.5 border-b border-line-subtle">
        <img
          src={BRAND_LOGO}
          alt="Logo cv.arshakarentcar"
          className="w-10 h-10 rounded-full object-cover ring-1 ring-brand/60"
        />
        <div>
          <div className="font-bold text-sm leading-tight">{business.business_name}</div>
          <div className="text-[11px] text-brand-text">Admin Dashboard</div>
        </div>
      </div>
      <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
        {ADMIN_NAV_ITEMS.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onSelectTab(id)}
            className={`w-fit lg:w-full shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition cursor-pointer ${tab === id ? "bg-brand text-brand-fg font-bold shadow-lg shadow-brand/20" : "text-ink-secondary hover:bg-hover hover:text-ink"}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
            {id === "bookings" && (pendingCount > 0 || overdueCount > 0) && (
              <span className="ml-auto flex items-center gap-1">
                {pendingCount > 0 && (
                  <span className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${tab === id ? "bg-black text-brand" : "bg-accent text-accent-fg"}`}>{pendingCount}</span>
                )}
                {overdueCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-red-500 text-white font-bold" title="Booking terlambat">{overdueCount}</span>
                )}
              </span>
            )}
          </button>
        ))}
      </nav>
      <div className="mt-auto p-3 border-t border-line-subtle flex lg:flex-col gap-1">
        <ThemeToggle showLabel className="lg:w-full" />
        <Link href="/" className="lg:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm text-ink-secondary hover:bg-hover hover:text-ink lg:whitespace-nowrap">
          <ExternalLink className="w-4 h-4" /><span>Lihat Website</span>
        </Link>
        <button onClick={onLogout} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm text-ink-secondary hover:bg-hover hover:text-ink text-left cursor-pointer">
          <LogOut className="w-4 h-4" /><span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
