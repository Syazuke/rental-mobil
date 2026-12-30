export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  );
}

export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const MORPH_MIN_LOADING_MS = 780;
export const MORPH_SUCCESS_MS = 650;
export const MORPH_QUICK_MS = 580;
