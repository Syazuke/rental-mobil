"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function BackToTopButton() {
  const isAdmin = usePathname()?.startsWith("/admin");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const raw = (scrollY - 80) / 60;
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress(clamped);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    const startY = window.scrollY;
    const duration = 600;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = easeInOutCubic(t);

      window.scrollTo(0, startY * (1 - eased));

      if (t < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  };

  const translateY = (1 - progress) * 10;

  if (isAdmin) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Kembali ke atas"
      style={{
        opacity: progress,
        transform: `translateY(${translateY}px)`,
      }}
      className={`fixed bottom-44 right-4 lg:bottom-26 lg:right-7 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-brand-fg card-shadow transition-[colors,transform] duration-200 ease-out hover:bg-brand-hover active:scale-95 ${
        progress === 0 ? "pointer-events-none" : "cursor-pointer"
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </button>
  );
}
