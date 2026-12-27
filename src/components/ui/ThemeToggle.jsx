"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export default function ThemeToggle({ showLabel = false, className = "" }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "light" ? "Ganti ke mode gelap" : "Ganti ke mode terang"}
      title={theme === "light" ? "Ganti ke mode gelap" : "Ganti ke mode terang"}
      className={
        showLabel
          ? `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-ink-secondary hover:bg-hover hover:text-ink transition cursor-pointer ${className}`
          : `w-10 h-10 rounded-full border border-line bg-elevated text-brand-text hover:bg-brand hover:text-brand-fg hover:border-brand flex items-center justify-center transition cursor-pointer ${className}`
      }
    >
      <span className="theme-icon-sun items-center gap-2.5">
        <Sun className="w-4 h-4 shrink-0" />
        {showLabel && <span className="lg:whitespace-nowrap">Mode Terang</span>}
      </span>
      <span className="theme-icon-moon items-center gap-2.5">
        <Moon className="w-4 h-4 shrink-0" />
        {showLabel && <span className="lg:whitespace-nowrap">Mode Gelap</span>}
      </span>
    </button>
  );
}
