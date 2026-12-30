"use client";

import { Check, LoaderCircle } from "lucide-react";

export default function MorphingButton({
  state = "idle",
  children,
  loadingLabel = "Memproses",
  successText = "Terkirim",
  icon: Icon,
  className = "",
  disabled = false,
  type = "submit",
  ...props
}) {
  const isLoading = state === "loading";
  const isSuccess = state === "success";
  const isActive = isLoading || isSuccess;

  const shape = isLoading
    ? "w-12 cursor-wait rounded-full bg-brand text-brand-fg shadow-[0_0_0_6px_rgba(242,186,5,0.18)]"
    : isSuccess
      ? "w-48 cursor-default rounded-full bg-accent text-accent-fg"
      : "w-full rounded-xl bg-brand text-brand-fg hover:bg-brand-hover active:scale-[0.99]";

  return (
    <button
      type={type}
      disabled={disabled || isActive}
      aria-busy={isLoading}
      data-state={state}
      className={`relative mx-auto flex h-12 items-center justify-center overflow-hidden text-sm font-semibold transition-[width,border-radius,background-color,color,box-shadow,transform] duration-[400ms] ease-[cubic-bezier(0.65,0,0.35,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-surface motion-reduce:transition-none ${shape} ${className}`}
      {...props}
    >
      <span
        aria-hidden={isActive}
        className={`flex items-center justify-center gap-2 whitespace-nowrap transition-all duration-300 ease-out motion-reduce:transition-none ${
          isActive
            ? "pointer-events-none absolute inset-0 -translate-y-2 scale-95 opacity-0"
            : "translate-y-0 scale-100 opacity-100"
        }`}
      >
        {Icon && <Icon className="h-4 w-4" />}
        {children}
      </span>

      <span
        aria-hidden={!isLoading}
        className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out motion-reduce:transition-none ${
          isLoading
            ? "scale-100 opacity-100 delay-100"
            : "scale-50 opacity-0"
        }`}
      >
        <LoaderCircle
          className="h-5 w-5 animate-spin motion-reduce:animate-none"
          strokeWidth={2.5}
        />
      </span>

      <span
        aria-hidden={!isSuccess}
        className={`absolute inset-0 flex items-center justify-center gap-2 whitespace-nowrap px-4 transition-all duration-300 ease-out motion-reduce:transition-none ${
          isSuccess
            ? "translate-y-0 scale-100 opacity-100 delay-150"
            : "translate-y-2 scale-95 opacity-0"
        }`}
      >
        <Check className="h-4 w-4" strokeWidth={3} />
        {successText}
      </span>

      <span role="status" aria-live="polite" className="sr-only">
        {isLoading ? loadingLabel : isSuccess ? successText : ""}
      </span>
    </button>
  );
}
