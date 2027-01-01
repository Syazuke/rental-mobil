"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { prefersReducedMotion } from "@/lib/utils/motion";

const PREVIEW_WIDTH = 200;
const PREVIEW_HEIGHT = 200;
const PREVIEW_OFFSET_X = 24;
const PREVIEW_OFFSET_Y = 100;
const VIEWPORT_MARGIN = 12;

export default function UnitSelect({
  id,
  units = [],
  value,
  onChange,
  getOptionLabel = (unit) => unit.unit_name,
  placeholder = "Pilih unit",
  tone = "default",
  ariaLabel,
  ariaDescribedBy,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hoveredUnit, setHoveredUnit] = useState(null);
  const [portalReady, setPortalReady] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const previewRef = useRef(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const frameRef = useRef(0);
  const optionRefs = useRef([]);

  const dark = tone === "dark";
  const selectedIndex = useMemo(
    () => units.findIndex((unit) => unit.unit_id === value),
    [units, value],
  );
  const selectedUnit = selectedIndex >= 0 ? units[selectedIndex] : null;
  const showPreview = Boolean(hoveredUnit?.image_url);

  useEffect(() => setPortalReady(true), []);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
      setHoveredUnit(null);
      return;
    }
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const updatePointerTarget = useCallback((event) => {
    targetRef.current = { x: event.clientX, y: event.clientY };
  }, []);

  useEffect(() => {
    if (!showPreview) return;
    currentRef.current = { ...targetRef.current };
    const reduced = prefersReducedMotion();

    function tick() {
      const element = previewRef.current;
      if (!element) return;
      const target = targetRef.current;
      const current = currentRef.current;
      const factor = reduced ? 1 : 0.24;
      current.x += (target.x - current.x) * factor;
      current.y += (target.y - current.y) * factor;

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      let left = current.x + PREVIEW_OFFSET_X;
      if (left + PREVIEW_WIDTH > viewportWidth - VIEWPORT_MARGIN) {
        left = current.x - PREVIEW_WIDTH - PREVIEW_OFFSET_X;
      }
      left = Math.max(
        VIEWPORT_MARGIN,
        Math.min(left, viewportWidth - PREVIEW_WIDTH - VIEWPORT_MARGIN),
      );
      let top = current.y - PREVIEW_OFFSET_Y;
      top = Math.max(
        VIEWPORT_MARGIN,
        Math.min(top, viewportHeight - PREVIEW_HEIGHT - VIEWPORT_MARGIN),
      );

      element.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      frameRef.current = requestAnimationFrame(tick);
    }

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [showPreview]);

  function choose(unit) {
    onChange(unit.unit_id);
    setOpen(false);
    setHoveredUnit(null);
    triggerRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      if (open) {
        event.preventDefault();
        setOpen(false);
      }
      return;
    }
    if (event.key === "Tab") {
      if (open) setOpen(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((prev) =>
        Math.min(units.length - 1, prev < 0 ? 0 : prev + 1),
      );
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((prev) => Math.max(0, prev < 0 ? 0 : prev - 1));
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      if (!open) return;
      event.preventDefault();
      const unit = units[activeIndex] || units[selectedIndex];
      if (unit) choose(unit);
      return;
    }
    if (event.key === "Home" && open) {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (event.key === "End" && open) {
      event.preventDefault();
      setActiveIndex(units.length - 1);
    }
  }

  const triggerText = selectedUnit ? getOptionLabel(selectedUnit) : placeholder;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? `${id}-listbox` : undefined}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-activedescendant={
          open && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined
        }
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left text-sm focus:outline-none focus:ring-2 focus:ring-brand/40 transition ${
          dark
            ? "bg-white/10 border-white/25 text-white"
            : "bg-elevated border-line text-ink"
        }`}
      >
        <span
          className={`truncate ${
            selectedUnit
              ? ""
              : dark
                ? "text-white/70"
                : "text-ink-subtle"
          }`}
        >
          {triggerText}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          } ${dark ? "text-white/70" : "text-ink-muted"}`}
        />
      </button>

      {open && units.length > 0 && (
        <div
          id={`${id}-listbox`}
          role="listbox"
          aria-label={ariaLabel || "Pilihan unit"}
          onPointerMove={updatePointerTarget}
          onMouseLeave={() => setHoveredUnit(null)}
          className={`unit-dropdown absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-xl border p-1 shadow-2xl ${
            dark
              ? "bg-zinc-950/95 border-white/20 text-zinc-100 backdrop-blur"
              : "bg-surface border-line text-ink"
          }`}
        >
          {units.map((unit, index) => {
            const highlighted = index === activeIndex;
            return (
              <button
                key={unit.unit_id}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                id={`${id}-option-${index}`}
                type="button"
                role="option"
                aria-selected={unit.unit_id === value}
                tabIndex={-1}
                onMouseEnter={(event) => {
                  setActiveIndex(index);
                  setHoveredUnit(unit);
                  targetRef.current = {
                    x: event.clientX,
                    y: event.clientY,
                  };
                }}
                onClick={() => choose(unit)}
                className={`w-full flex items-center justify-between gap-3 rounded-lg border-b px-3 py-2.5 text-left text-sm transition-colors cursor-pointer last:border-b-0 ${
                  dark ? "border-white/10" : "border-line-subtle"
                } ${
                  highlighted
                    ? "text-brand-text bg-hover"
                    : dark
                      ? "text-zinc-300"
                      : "text-ink-secondary"
                }`}
              >
                <span className="truncate">{getOptionLabel(unit)}</span>
                <ArrowRight
                  className={`w-3.5 h-3.5 shrink-0 transition-all ${
                    highlighted
                      ? "opacity-100 translate-x-0"
                      : "opacity-0 -translate-x-1"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

      {portalReady &&
        hoveredUnit?.image_url &&
        createPortal(
          <div
            ref={previewRef}
            aria-hidden="true"
            className="fixed left-0 top-0 z-[100] pointer-events-none"
            style={{ willChange: "transform" }}
          >
            <div className="unit-hover-preview overflow-hidden rounded-2xl border border-line bg-elevated shadow-2xl w-[200px] h-[200px]">
              <img
                src={hoveredUnit.image_url}
                alt=""
                draggable={false}
                decoding="async"
                className="w-full h-full object-contain object-center p-1"
              />
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
