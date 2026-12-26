"use client";

import { Fragment } from "react";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { BRAND_LOGO } from "@/lib/constants";
import { ADMIN_NAV_ITEMS } from "./adminConfig";

export default function AdminSidebar({ business, tab, onSelectTab, pendingCount, overdueCount, onLogout }) {
  return (
    <aside className="lg:w-max lg:min-w-64 bg-[#0b0b0d] border-b lg:border-b-0 lg:border-r border-brand/20 text-zinc-100 flex flex-col shrink-0">
      <div className="p-5 flex items-center gap-2.5 border-b border-white/10">
        <img
          src={BRAND_LOGO}
          alt="Logo cv.arshakarentcar"
          className="w-10 h-10 rounded-full object-cover ring-1 ring-brand/50"
        />
        <div>
          <div className="font-bold text-sm leading-tight">{business.business_name}</div>
          <div className="text-[11px] text-brand">Admin Dashboard</div>
        </div>
      </div>
      <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
        {ADMIN_NAV_ITEMS.map(({ id, icon: Icon, label, group }) => (
          <Fragment key={id}>
          {group && <div className="hidden lg:block px-3.5 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">{group}</div>}
          <button
            onClick={() => onSelectTab(id)}
            className={`w-fit lg:w-full shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${tab === id ? "bg-brand text-black font-bold shadow-lg shadow-brand/20" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
            {id === "bookings" && (pendingCount > 0 || overdueCount > 0) && (
              <span className="ml-auto flex items-center gap-1">
                {pendingCount > 0 && (
                  <span className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${tab === id ? "bg-black text-brand" : "bg-accent text-black"}`}>{pendingCount}</span>
                )}
                {overdueCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-red-500 text-white font-bold" title="Booking terlambat">{overdueCount}</span>
                )}
              </span>
            )}
          </button>
          </Fragment>
        ))}
      </nav>
      <div className="mt-auto p-3 border-t border-white/10 flex lg:flex-col gap-1">
        <Link href="/" className="lg:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm text-zinc-300 hover:bg-white/10 hover:text-white lg:whitespace-nowrap">
          <ExternalLink className="w-4 h-4" /><span>Lihat Website</span>
        </Link>
        <button onClick={onLogout} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm text-zinc-300 hover:bg-white/10 hover:text-white text-left">
          <LogOut className="w-4 h-4" /><span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
