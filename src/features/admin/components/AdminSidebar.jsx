"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { BRAND_LOGO } from "@/lib/utils/constants";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { ADMIN_NAV_ITEMS } from "../adminConfig";
import {
  ADMIN_SIDEBAR_DEFAULT_WIDTH,
  ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH,
  ADMIN_SIDEBAR_KEYBOARD_LARGE_STEP,
  ADMIN_SIDEBAR_KEYBOARD_STEP,
  ADMIN_SIDEBAR_MAX_WIDTH,
  ADMIN_SIDEBAR_MIN_WIDTH,
  applySidebarCssVars,
  clampSidebarWidth,
} from "../sidebarLayout";

export default function AdminSidebar({
  business,
  tab,
  onSelectTab,
  pendingCount,
  overdueCount,
  onLogout,
  width,
  onWidthChange,
  onReset,
  shellRef,
}) {
  const [expanded, setExpanded] = useState(
    () => clampSidebarWidth(width) >= ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH,
  );
  const expandedRef = useRef(expanded);
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);
  const liveWidth = useRef(clampSidebarWidth(width));
  const frame = useRef(null);
  const pendingX = useRef(null);

  function applyLiveWidth(next) {
    const clamped = clampSidebarWidth(next);
    liveWidth.current = clamped;
    if (shellRef?.current) applySidebarCssVars(shellRef.current, clamped);
    const nextExpanded = clamped >= ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH;
    if (expandedRef.current !== nextExpanded) {
      expandedRef.current = nextExpanded;
      setExpanded(nextExpanded);
    }
  }

  useEffect(() => {
    const next = clampSidebarWidth(width);
    liveWidth.current = next;
    if (shellRef?.current) applySidebarCssVars(shellRef.current, next);
    const nextExpanded = next >= ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH;
    if (expandedRef.current !== nextExpanded) {
      expandedRef.current = nextExpanded;
      setExpanded(nextExpanded);
    }
  }, [width, shellRef]);

  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      shellRef?.current?.classList.remove("is-resizing");
    },
    [shellRef],
  );

  function flushPointerWidth() {
    frame.current = null;
    if (!drag.current || pendingX.current === null) return;
    const clientX = pendingX.current;
    pendingX.current = null;
    applyLiveWidth(drag.current.startWidth + (clientX - drag.current.startX));
  }

  function handlePointerDown(e) {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = {
      startX: e.clientX,
      startWidth: clampSidebarWidth(liveWidth.current),
    };
    shellRef?.current?.classList.add("is-resizing");
    setDragging(true);
  }

  function handlePointerMove(e) {
    if (!drag.current) return;
    pendingX.current = e.clientX;
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(flushPointerWidth);
  }

  function handlePointerEnd(e) {
    if (!drag.current) return;
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    if (e.type !== "pointercancel") {
      const clientX = pendingX.current ?? e.clientX;
      if (typeof clientX === "number") {
        applyLiveWidth(drag.current.startWidth + (clientX - drag.current.startX));
      }
    }
    pendingX.current = null;
    drag.current = null;
    shellRef?.current?.classList.remove("is-resizing");
    setDragging(false);
    onWidthChange(liveWidth.current);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function handleKeyDown(e) {
    const step = e.shiftKey
      ? ADMIN_SIDEBAR_KEYBOARD_LARGE_STEP
      : ADMIN_SIDEBAR_KEYBOARD_STEP;
    let next = null;
    if (e.key === "ArrowLeft") next = liveWidth.current - step;
    else if (e.key === "ArrowRight") next = liveWidth.current + step;
    else if (e.key === "Home") next = ADMIN_SIDEBAR_MIN_WIDTH;
    else if (e.key === "End") next = ADMIN_SIDEBAR_MAX_WIDTH;
    if (next === null) return;
    e.preventDefault();
    applyLiveWidth(next);
    onWidthChange(clampSidebarWidth(next));
  }

  function handleReset() {
    applyLiveWidth(ADMIN_SIDEBAR_DEFAULT_WIDTH);
    onReset?.();
  }

  return (
    <aside className="admin-sidebar relative lg:w-[var(--admin-sidebar-width,88px)] lg:sticky lg:top-0 lg:h-screen bg-chrome border-b lg:border-b-0 lg:border-r border-line text-ink flex flex-col shrink-0 transition-colors">
      <div
        className={`p-4 lg:px-3 lg:py-0 lg:h-[76px] flex items-center gap-2.5 border-b border-line-subtle ${
          expanded ? "lg:justify-start" : "lg:justify-center"
        }`}
      >
        <img
          src={BRAND_LOGO}
          alt={`Logo ${business.business_name}`.trim()}
          title={`${business.business_name} — Admin Dashboard`}
          className="w-10 h-10 lg:w-[var(--admin-sidebar-logo,40px)] lg:h-[var(--admin-sidebar-logo,40px)] rounded-full object-cover ring-1 ring-brand/60 shrink-0"
        />
        <div className="lg:hidden min-w-0">
          <div className="font-bold text-sm leading-tight truncate">
            {business.business_name}
          </div>
          <div className="text-[11px] text-brand-text">Admin Dashboard</div>
        </div>
        {expanded && (
          <div className="hidden lg:block min-w-0">
            <div className="font-bold leading-tight truncate text-[length:var(--admin-sidebar-label,10px)]">
              {business.business_name}
            </div>
            <div className="text-[11px] text-brand-text truncate">
              Admin Dashboard
            </div>
          </div>
        )}
      </div>

      <nav className="p-2 lg:px-[var(--admin-sidebar-nav-px,8px)] lg:py-3 flex lg:flex-col lg:items-stretch gap-1.5 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto">
        {ADMIN_NAV_ITEMS.map(({ id, icon: Icon, label, shortLabel, group }) => {
          const active = tab === id;
          const caption = shortLabel || label;
          return (
            <Fragment key={id}>
              {group &&
                (expanded ? (
                  <div className="hidden lg:block pt-2 px-2 text-[length:var(--admin-sidebar-group-label,9px)] font-bold uppercase text-ink-muted whitespace-nowrap">
                    {group}
                  </div>
                ) : (
                  <div className="hidden lg:block mx-auto my-1 h-px w-6 bg-line-subtle" />
                ))}
              <button
                type="button"
                onClick={() => onSelectTab(id)}
                title={label}
                className={`relative shrink-0 w-fit lg:w-full flex items-center gap-2 lg:gap-[var(--admin-sidebar-gap,4px)] px-3 py-2 lg:px-[var(--admin-sidebar-item-px,8px)] lg:py-[var(--admin-sidebar-item-py,8px)] rounded-xl whitespace-nowrap transition cursor-pointer ${
                  expanded
                    ? "lg:flex-row lg:justify-start"
                    : "lg:flex-col lg:justify-center"
                } ${
                  active
                    ? "bg-brand text-brand-fg font-bold shadow-lg shadow-brand/20"
                    : "text-ink-secondary hover:bg-hover hover:text-ink font-medium"
                }`}
              >
                <Icon className="w-5 h-5 lg:w-[var(--admin-sidebar-icon,18px)] lg:h-[var(--admin-sidebar-icon,18px)] shrink-0" />
                <span className="text-xs lg:text-[length:var(--admin-sidebar-label,10px)] leading-tight whitespace-nowrap lg:text-center">
                  <span className="lg:hidden">{label}</span>
                  <span className={`hidden lg:inline ${expanded ? "lg:text-left" : ""}`}>
                    {expanded ? label : caption}
                  </span>
                </span>
                {id === "bookings" && (pendingCount > 0 || overdueCount > 0) && (
                  <span
                    className={`flex items-center gap-0.5 ${
                      expanded
                        ? "lg:static lg:ms-auto"
                        : "lg:absolute lg:top-1 lg:right-1"
                    }`}
                  >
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

      <div className="mt-auto p-2 lg:px-[var(--admin-sidebar-nav-px,8px)] border-t border-line-subtle flex lg:flex-col items-center gap-1.5">
        <div
          className={`shrink-0 w-fit lg:w-full flex items-center gap-0.5 px-1 lg:px-[var(--admin-sidebar-item-px,8px)] py-1 ${
            expanded
              ? "lg:flex-row lg:justify-start lg:gap-[var(--admin-sidebar-gap,4px)]"
              : "lg:flex-col lg:justify-center"
          }`}
        >
          <ThemeToggle className="lg:justify-center" />
          <span className="hidden lg:block text-[length:var(--admin-sidebar-label,10px)] leading-tight text-ink-secondary whitespace-nowrap">
            Tema
          </span>
        </div>
        <Link
          href="/"
          title="Lihat Website"
          className={`shrink-0 w-fit lg:w-full flex items-center gap-2 lg:gap-[var(--admin-sidebar-gap,4px)] px-3 py-2 lg:px-[var(--admin-sidebar-item-px,8px)] lg:py-[var(--admin-sidebar-item-py,8px)] rounded-xl text-ink-secondary hover:bg-hover hover:text-ink whitespace-nowrap transition ${
            expanded
              ? "lg:flex-row lg:justify-start"
              : "lg:flex-col lg:justify-center"
          }`}
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          <span className="text-xs lg:text-[length:var(--admin-sidebar-label,10px)] leading-tight whitespace-nowrap">
            <span className="lg:hidden">Lihat Website</span>
            <span className="hidden lg:inline">
              {expanded ? "Lihat Website" : "Website"}
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={onLogout}
          title="Logout"
          className={`shrink-0 w-fit lg:w-full flex items-center gap-2 lg:gap-[var(--admin-sidebar-gap,4px)] px-3 py-2 lg:px-[var(--admin-sidebar-item-px,8px)] lg:py-[var(--admin-sidebar-item-py,8px)] rounded-xl text-ink-secondary hover:bg-hover hover:text-ink whitespace-nowrap transition cursor-pointer ${
            expanded
              ? "lg:flex-row lg:justify-start"
              : "lg:flex-col lg:justify-center"
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span className="text-xs lg:text-[length:var(--admin-sidebar-label,10px)] leading-tight whitespace-nowrap">
            <span className="lg:hidden">Logout</span>
            <span className="hidden lg:inline">
              {expanded ? "Logout" : "Keluar"}
            </span>
          </span>
        </button>
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Ubah lebar sidebar admin"
        aria-valuemin={ADMIN_SIDEBAR_MIN_WIDTH}
        aria-valuemax={ADMIN_SIDEBAR_MAX_WIDTH}
        aria-valuenow={Math.round(liveWidth.current)}
        tabIndex={0}
        title="Geser untuk mengubah lebar sidebar. Klik ganda untuk reset."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onDoubleClick={handleReset}
        onKeyDown={handleKeyDown}
        className="hidden lg:flex absolute top-0 right-[-5px] z-30 h-full w-2.5 items-center justify-center cursor-col-resize touch-none select-none focus:outline-none group"
      >
        <span
          className={`h-full w-px transition-colors ${
            dragging
              ? "bg-brand"
              : "bg-transparent group-hover:bg-brand group-focus-visible:bg-brand"
          }`}
        />
        <span
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full border border-line bg-elevated transition-opacity ${
            dragging
              ? "opacity-100 border-brand"
              : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
          }`}
        />
      </div>
    </aside>
  );
}
