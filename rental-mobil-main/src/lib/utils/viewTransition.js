export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function getInternalTarget(anchor, event, currentLocation) {
  if (!anchor || !event || !currentLocation) return null;
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return null;
  }
  if (anchor.hasAttribute?.("download")) return null;
  const anchorTarget = anchor.getAttribute?.("target");
  if (anchorTarget && anchorTarget !== "_self") return null;
  const href = anchor.getAttribute?.("href");
  if (!href || href.startsWith("#")) return null;

  let url;
  try {
    url = new URL(href, currentLocation.href);
  } catch {
    return null;
  }

  if (url.origin !== currentLocation.origin) return null;
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (
    url.pathname === currentLocation.pathname &&
    url.search === currentLocation.search
  ) {
    return null;
  }

  return `${url.pathname}${url.search}${url.hash}`;
}
