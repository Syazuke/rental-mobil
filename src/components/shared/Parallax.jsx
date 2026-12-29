"use client";

import { useEffect, useRef } from "react";

const scenes = new Set();
let frame = 0;
let listening = false;
let mediaQuery = null;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function updateScene(el) {
  if (prefersReducedMotion()) {
    el.style.setProperty("--parallax-progress", "0");
    return;
  }
  const rect = el.getBoundingClientRect();
  const range = window.innerHeight / 2 + rect.height / 2;
  if (range <= 0) {
    el.style.setProperty("--parallax-progress", "0");
    return;
  }
  const shift = rect.top + rect.height / 2 - window.innerHeight / 2;
  const progress = Math.max(-1, Math.min(1, shift / range));
  el.style.setProperty("--parallax-progress", progress.toFixed(4));
}

function updateAll() {
  frame = 0;
  for (const el of scenes) updateScene(el);
}

function scheduleUpdate() {
  if (frame) return;
  frame = window.requestAnimationFrame(updateAll);
}

function handleMotionChange() {
  scheduleUpdate();
}

function startListening() {
  if (listening) return;
  listening = true;
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener?.("change", handleMotionChange);
}

function stopListening() {
  if (!listening || scenes.size > 0) return;
  listening = false;
  window.removeEventListener("scroll", scheduleUpdate);
  window.removeEventListener("resize", scheduleUpdate);
  mediaQuery?.removeEventListener?.("change", handleMotionChange);
  mediaQuery = null;
  if (frame) {
    window.cancelAnimationFrame(frame);
    frame = 0;
  }
}

export function ParallaxScene({
  as: Tag = "div",
  className = "",
  children,
  ...props
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    scenes.add(el);
    startListening();
    updateScene(el);
    return () => {
      scenes.delete(el);
      stopListening();
    };
  }, []);
  return (
    <Tag ref={ref} className={className} {...props}>
      {children}
    </Tag>
  );
}

export function ParallaxLayer({
  as: Tag = "div",
  speed = 0.4,
  distance = 80,
  className = "",
  style,
  children,
  ...props
}) {
  const factor = Number((-(1 - speed) * distance).toFixed(3));
  return (
    <Tag
      className={["parallax-layer", className].filter(Boolean).join(" ")}
      style={{ "--parallax-factor": factor, ...style }}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function ParallaxBackdrop() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      if (prefersReducedMotion()) {
        el.style.setProperty("--backdrop-scroll", "0px");
        return;
      }
      const limit = window.innerHeight * 1.2;
      const scroll = Math.min(Math.max(window.scrollY, 0), limit);
      el.style.setProperty("--backdrop-scroll", `${scroll.toFixed(1)}px`);
    };
    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener?.("change", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mq.removeEventListener?.("change", schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="parallax-backdrop-layer absolute inset-0"
        style={{ "--parallax-speed": 0.15 }}
      >
        <div className="absolute -right-24 top-10 h-72 w-72 rounded-full border border-brand/20 bg-[radial-gradient(circle,rgba(212,175,55,0.28)_0%,rgba(212,175,55,0.08)_45%,transparent_72%)] sm:h-96 sm:w-96" />
        <span className="absolute right-24 top-28 h-2 w-2 rounded-full bg-brand/40" />
        <span className="absolute right-64 top-16 h-1.5 w-1.5 rounded-full bg-brand/30" />
      </div>
      <div
        className="parallax-backdrop-layer absolute inset-0"
        style={{ "--parallax-speed": 0.4 }}
      >
        <svg
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          fill="currentColor"
          className="absolute bottom-0 left-0 h-[34vh] w-full text-brand/10"
        >
          <path d="M0,180 C180,120 320,150 480,110 C660,64 800,148 980,118 C1160,88 1280,136 1440,96 L1440,260 L0,260 Z" />
        </svg>
      </div>
      <div
        className="parallax-backdrop-layer absolute inset-0"
        style={{ "--parallax-speed": 0.7 }}
      >
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          fill="currentColor"
          className="absolute -bottom-2 left-0 h-[26vh] w-full text-accent/10"
        >
          <path d="M0,160 C160,122 300,130 460,156 C640,186 780,118 960,140 C1140,162 1280,182 1440,148 L1440,220 L0,220 Z" />
        </svg>
      </div>
    </div>
  );
}
