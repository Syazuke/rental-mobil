"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  CalendarClock,
  Car,
  Check,
  KeyRound,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useRental } from "@/context/RentalContext";

const RENTAL_STEPS = [
  { id: "unit", number: "01", label: "Pilih Unit", icon: Car },
  { id: "schedule", number: "02", label: "Atur Jadwal", icon: CalendarClock },
  { id: "submit", number: "03", label: "Kirim Booking", icon: Send },
  { id: "verify", number: "04", label: "Verifikasi WA", icon: ShieldCheck },
  { id: "pickup", number: "05", label: "Serah Terima", icon: KeyRound },
];

function getRoundedBoxOffset(dx, dy, dist, halfSize, cornerRadius, gap) {
  const ux = Math.abs(dx) / dist;
  const uy = Math.abs(dy) / dist;
  const outerHalf = halfSize + gap;
  const clampedRadius = Math.min(cornerRadius, halfSize);
  const innerFlat = Math.max(0, halfSize - clampedRadius);
  const outerRadius = clampedRadius + gap;

  if (ux > 0) {
    const tX = outerHalf / ux;
    if (uy * tX <= innerFlat) return tX;
  }

  if (uy > 0) {
    const tY = outerHalf / uy;
    if (ux * tY <= innerFlat) return tY;
  }

  const b = innerFlat * (ux + uy);
  const c = 2 * innerFlat * innerFlat - outerRadius * outerRadius;
  const disc = Math.max(0, b * b - c);
  return b + Math.sqrt(disc);
}

export default function RentalStepsSection({
  activeStep,
  defaultStep = 0,
  onStepChange,
  className = "",
}) {
  const { business } = useRental();
  const businessName = business.business_name;
  const safeDefault = Math.min(
    RENTAL_STEPS.length - 1,
    Math.max(0, Number(defaultStep) || 0),
  );
  const [internalStep, setInternalStep] = useState(safeDefault);
  const [segments, setSegments] = useState([]);

  const containerRef = useRef(null);
  const boxRefs = useRef([]);
  const autoRunDoneRef = useRef(false);
  const autoRunTimerRef = useRef(null);
  const gradientPrefix = useId().replace(/:/g, "");

  const isControlled = typeof activeStep === "number";
  const currentIndex = Math.min(
    RENTAL_STEPS.length - 1,
    Math.max(0, isControlled ? activeStep : internalStep),
  );

  const measureConnectors = useCallback(() => {
    try {
      const container = containerRef.current;
      if (!container) return;

      const cRect = container.getBoundingClientRect();
      const boxes = RENTAL_STEPS.map((_, index) => {
        const el = boxRefs.current[index];
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        const computed = window.getComputedStyle(el);
        const radius = parseFloat(computed.borderTopLeftRadius) || 0;
        return {
          cx: rect.left - cRect.left + rect.width / 2,
          cy: rect.top - cRect.top + rect.height / 2,
          halfSize: Math.min(rect.width, rect.height) / 2,
          radius,
        };
      });

      const nextSegments = [];
      for (let i = 0; i < boxes.length - 1; i += 1) {
        const from = boxes[i];
        const to = boxes[i + 1];
        if (!from || !to) continue;

        const dx = to.cx - from.cx;
        const dy = to.cy - from.cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) continue;

        const gapFrom = Math.max(10, Math.round(from.halfSize * 0.28));
        const gapTo = Math.max(10, Math.round(to.halfSize * 0.28));
        const startOffset = getRoundedBoxOffset(
          dx,
          dy,
          dist,
          from.halfSize,
          from.radius,
          gapFrom,
        );
        const endOffset = getRoundedBoxOffset(
          -dx,
          -dy,
          dist,
          to.halfSize,
          to.radius,
          gapTo,
        );

        if (startOffset + endOffset >= dist - 6) continue;

        const ux = dx / dist;
        const uy = dy / dist;
        const x1 = from.cx + ux * startOffset;
        const y1 = from.cy + uy * startOffset;
        const x2 = to.cx - ux * endOffset;
        const y2 = to.cy - uy * endOffset;

        nextSegments.push({
          id: `${RENTAL_STEPS[i].id}-${RENTAL_STEPS[i + 1].id}`,
          index: i,
          x1,
          y1,
          x2,
          y2,
          length: Math.hypot(x2 - x1, y2 - y1),
        });
      }

      setSegments(nextSegments);
    } catch {
      setSegments([]);
    }
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(measureConnectors);
    let observer = null;

    try {
      if (typeof ResizeObserver !== "undefined" && containerRef.current) {
        observer = new ResizeObserver(measureConnectors);
        observer.observe(containerRef.current);
      }
    } catch {
      observer = null;
    }

    window.addEventListener("resize", measureConnectors);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      window.removeEventListener("resize", measureConnectors);
    };
  }, [measureConnectors]);

  useEffect(() => {
    if (isControlled || autoRunDoneRef.current) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          cancelled ||
          autoRunDoneRef.current ||
          !entries.some((entry) => entry.isIntersecting)
        ) {
          return;
        }
        autoRunDoneRef.current = true;
        observer.disconnect();

        let nextStep = 1;
        const advance = () => {
          if (cancelled || nextStep >= RENTAL_STEPS.length) return;
          setInternalStep(nextStep);
          nextStep += 1;
          if (nextStep < RENTAL_STEPS.length) {
            autoRunTimerRef.current = setTimeout(advance, 700);
          }
        };

        setInternalStep(0);
        autoRunTimerRef.current = setTimeout(advance, 650);
      },
      { threshold: 0.35 },
    );
    observer.observe(node);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (autoRunTimerRef.current) clearTimeout(autoRunTimerRef.current);
    };
  }, [isControlled]);

  function handleSelectStep(index, step) {
    if (autoRunTimerRef.current) {
      clearTimeout(autoRunTimerRef.current);
      autoRunTimerRef.current = null;
    }
    autoRunDoneRef.current = true;
    if (!isControlled) {
      setInternalStep(index);
    }
    if (typeof onStepChange === "function") {
      onStepChange(index, step);
    }
  }

  return (
    <section
      className={`w-full overflow-x-clip py-12 sm:py-16 lg:py-20 ${className}`}
      aria-labelledby="rental-steps-heading"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2
          id="rental-steps-heading"
          className="text-center text-2xl sm:text-3xl md:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight text-ink mb-12 sm:mb-14 lg:mb-16"
        >
          Langkah Mudah Sewa Mobil &amp; Motor di{" "}
          <span className="text-brand-text">{businessName}</span>
        </h2>

        <div
          ref={containerRef}
          role="tablist"
          aria-label="Tahapan sewa kendaraan"
          className="relative flex flex-col gap-6 sm:gap-7 md:grid md:grid-cols-5 md:gap-0 items-stretch md:items-start py-2"
        >
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 w-full h-full overflow-visible"
          >
            <defs>
              {segments.map((seg) => (
                <linearGradient
                  key={`grad-${seg.id}`}
                  id={`${gradientPrefix}-grad-${seg.index}`}
                  gradientUnits="userSpaceOnUse"
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                >
                  <stop offset="0%" stopColor="var(--theme-step-grad-1)" />
                  <stop offset="55%" stopColor="var(--theme-step-grad-2)" />
                  <stop offset="100%" stopColor="var(--theme-step-grad-3)" />
                </linearGradient>
              ))}
            </defs>
            {segments.map((seg) => {
              const isCompleted = seg.index < currentIndex;
              return (
                <g key={seg.id}>
                  <line
                    x1={seg.x1}
                    y1={seg.y1}
                    x2={seg.x2}
                    y2={seg.y2}
                    stroke="var(--theme-step-track)"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                  />
                  <line
                    x1={seg.x1}
                    y1={seg.y1}
                    x2={seg.x2}
                    y2={seg.y2}
                    stroke={`url(#${gradientPrefix}-grad-${seg.index})`}
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    strokeDasharray={seg.length}
                    style={{
                      strokeDashoffset: isCompleted ? 0 : seg.length,
                      opacity: isCompleted ? 1 : 0,
                      transition:
                        "stroke-dashoffset 500ms ease-out, opacity 280ms ease-out",
                    }}
                  />
                </g>
              );
            })}
          </svg>

          {RENTAL_STEPS.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === currentIndex;
            const isCompleted = index < currentIndex;
            const isLowerStep = index % 2 === 1;

            return (
              <div
                key={step.id}
                role="presentation"
                className={`relative z-10 flex flex-col items-center w-[44%] sm:w-[40%] md:w-full ${
                  isLowerStep
                    ? "self-end md:self-auto md:pt-[196px] lg:pt-[228px]"
                    : "self-start md:self-auto"
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectStep(index, step)}
                  className={`group flex flex-col items-center w-full text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 rounded-3xl p-1 cursor-pointer ${
                    isLowerStep ? "" : "md:flex-col-reverse"
                  }`}
                >
                  <div
                    ref={(el) => {
                      boxRefs.current[index] = el;
                    }}
                    className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] md:w-20 md:h-20 lg:w-24 lg:h-24 shrink-0 rounded-2xl md:rounded-3xl"
                  >
                    <div
                      className={`w-full h-full rounded-2xl md:rounded-3xl flex items-center justify-center border-2 transition-all duration-300 ${
                        isActive
                          ? "bg-brand text-brand-fg border-brand scale-105 shadow-[0_0_38px_rgba(242,186,5,0.42)]"
                          : isCompleted
                            ? "bg-brand-soft text-brand-text border-brand/50 group-hover:border-brand"
                            : "bg-elevated text-ink-muted border-line group-hover:border-line-strong group-hover:text-ink"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 lg:w-11 lg:h-11 stroke-[2.5]" />
                      ) : (
                        <Icon className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 lg:w-11 lg:h-11" />
                      )}
                    </div>
                  </div>

                  <span
                    className={`px-1 sm:px-2 text-xs sm:text-sm md:text-[15px] lg:text-base font-bold leading-snug tracking-tight transition-colors ${
                      isLowerStep
                        ? "mt-3 md:mt-3.5 lg:mt-4"
                        : "mt-3 md:mt-0 md:h-16 lg:h-[72px] md:flex md:items-end md:justify-center md:pb-3.5"
                    } ${
                      isActive
                        ? "text-brand-text"
                        : isCompleted
                          ? "text-ink-secondary"
                          : "text-ink-muted group-hover:text-ink"
                    }`}
                  >
                    {step.number}. {step.label}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
