"use client";

import { Fragment } from "react";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { BRAND_LOGO } from "@/lib/constants";
import ThemeToggle from "@/components/ThemeToggle";
import { ADMIN_NAV_ITEMS } from "./adminConfig";

export default function AdminSidebar({
  business,
  tab,
  onSelectTab,
  pendingCount,
  overdueCount,
  onLogout,
}) {
  return (
    <aside className="lg:w-fit lg:min-w-[88px] lg:sticky lg:top-0 lg:h-screen bg-chrome border-b lg:border-b-0 lg:border-r border-line text-ink flex flex-col shrink-0 transition-colors">
      <div className="p-4 lg:px-3 lg:py-0 lg:h-[76px] flex items-center lg:justify-center gap-2.5 border-b border-line-subtle">
        <img
          src={BRAND_LOGO}
          alt="Logo cv.arshakarentcar"
          title={`${business.business_name} — Admin Dashboard`}
          className="w-10 h-10 rounded-full object-cover ring-1 ring-brand/60 shrink-0"
        />
        <div className="lg:hidden min-w-0">
          <div className="font-bold text-sm leading-tight truncate">
            {business.business_name}
          </div>
          <div className="text-[11px] text-brand-text">Admin Dashboard</div>
        </div>
      </div>

      <nav className="p-2 lg:px-2.5 lg:py-3 flex lg:flex-col lg:items-center gap-1.5 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto">
        {ADMIN_NAV_ITEMS.map(({ id, icon: Icon, label, shortLabel, group }) => {
          const active = tab === id;
          const caption = shortLabel || label;
          return (
            <Fragment key={id}>
            {group && <div className="hidden lg:block pt-2 text-[9px] font-bold uppercase text-ink-muted">{group}</div>}
            <button
              type="button"
              onClick={() => onSelectTab(id)}
              title={label}
              className={`relative shrink-0 w-fit lg:min-w-full flex items-center lg:flex-col lg:justify-center gap-2 lg:gap-1 px-3 py-2 lg:px-3.5 lg:py-2.5 rounded-xl whitespace-nowrap transition cursor-pointer ${
                active
                  ? "bg-brand text-brand-fg font-bold shadow-lg shadow-brand/20"
                  : "text-ink-secondary hover:bg-hover hover:text-ink font-medium"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-xs lg:text-[10px] leading-tight whitespace-nowrap lg:text-center">
                <span className="lg:hidden">{label}</span>
                <span className="hidden lg:inline">{caption}</span>
              </span>
              {id === "bookings" && (pendingCount > 0 || overdueCount > 0) && (
                <span className="flex items-center gap-0.5 lg:absolute lg:top-1 lg:right-1">
                  {pendingCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 lg:px-1 lg:py-0 lg:min-w-[16px] lg:h-[16px] lg:flex lg:items-center lg:justify-center text-[10px] lg:text-[9px] rounded-full font-bold ${
                        active
                          ? "bg-black text-brand"
                          : "bg-accent text-accent-fg"
                      }`}
                    >
                      {pendingCount}
                    </span>
                  )}
                  {overdueCount > 0 && (
                    <span
                      className="px-1.5 py-0.5 lg:px-1 lg:py-0 lg:min-w-[16px] lg:h-[16px] lg:flex lg:items-center lg:justify-center text-[10px] lg:text-[9px] rounded-full bg-red-500 text-white font-bold"
                      title="Booking terlambat"
                    >
                      {overdueCount}
                    </span>
                  )}
                </span>
              )}
            </button>
            </Fragment>
          );
        })}
      </nav>

      <div className="mt-auto p-2 lg:px-2.5 border-t border-line-subtle flex lg:flex-col items-center gap-1.5">
        <div className="shrink-0 w-fit lg:min-w-full flex lg:flex-col items-center justify-center gap-0.5 px-1 lg:px-3 py-1">
          <ThemeToggle className="lg:justify-center" />
          <span className="hidden lg:block text-[10px] leading-tight text-ink-secondary whitespace-nowrap">
            Tema
          </span>
        </div>
        <Link
          href="/"
          title="Lihat Website"
          className="shrink-0 w-fit lg:min-w-full flex items-center lg:flex-col lg:justify-center gap-2 lg:gap-1 px-3 py-2 lg:px-3.5 lg:py-2 rounded-xl text-ink-secondary hover:bg-hover hover:text-ink whitespace-nowrap transition"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          <span className="text-xs lg:text-[10px] leading-tight whitespace-nowrap">
            <span className="lg:hidden">Lihat Website</span>
            <span className="hidden lg:inline">Website</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={onLogout}
          title="Logout"
          className="shrink-0 w-fit lg:min-w-full flex items-center lg:flex-col lg:justify-center gap-2 lg:gap-1 px-3 py-2 lg:px-3.5 lg:py-2 rounded-xl text-ink-secondary hover:bg-hover hover:text-ink whitespace-nowrap transition cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span className="text-xs lg:text-[10px] leading-tight whitespace-nowrap">
            <span className="lg:hidden">Logout</span>
            <span className="hidden lg:inline">Keluar</span>
          </span>
        </button>
      </div>
    </aside>
  );
}
