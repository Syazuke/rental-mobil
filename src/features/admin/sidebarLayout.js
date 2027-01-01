export const ADMIN_SIDEBAR_MIN_WIDTH = 88;
export const ADMIN_SIDEBAR_MAX_WIDTH = 340;
export const ADMIN_SIDEBAR_DEFAULT_WIDTH = 224;
export const ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH = 176;
export const ADMIN_SIDEBAR_STORAGE_KEY = "rental-admin-sidebar-width-v2";
export const ADMIN_SIDEBAR_KEYBOARD_STEP = 8;
export const ADMIN_SIDEBAR_KEYBOARD_LARGE_STEP = 24;

export function clampSidebarWidth(value) {
  if (value === null || value === undefined || value === "") {
    return ADMIN_SIDEBAR_DEFAULT_WIDTH;
  }
  const numeric = typeof value === "string" ? Number(value.trim()) : Number(value);
  if (!Number.isFinite(numeric)) return ADMIN_SIDEBAR_DEFAULT_WIDTH;
  return Math.min(
    ADMIN_SIDEBAR_MAX_WIDTH,
    Math.max(ADMIN_SIDEBAR_MIN_WIDTH, Math.round(numeric)),
  );
}

export function getSidebarProgress(width) {
  const clamped = clampSidebarWidth(width);
  return (
    (clamped - ADMIN_SIDEBAR_MIN_WIDTH) /
    (ADMIN_SIDEBAR_MAX_WIDTH - ADMIN_SIDEBAR_MIN_WIDTH)
  );
}

export function getAdminContentScale(width) {
  return Number((1 - getSidebarProgress(width) * 0.08).toFixed(4));
}

export function buildSidebarCssVars(width) {
  const clamped = clampSidebarWidth(width);
  const progress = getSidebarProgress(clamped);
  const lerp = (min, max) => Number((min + (max - min) * progress).toFixed(2));
  return {
    "--admin-sidebar-width": `${clamped}px`,
    "--admin-sidebar-progress": String(progress.toFixed(4)),
    "--admin-sidebar-label": `${lerp(12, 14)}px`,
    "--admin-sidebar-group-label": `${lerp(12, 13)}px`,
    "--admin-sidebar-icon": `${lerp(18, 22)}px`,
    "--admin-sidebar-logo": `${lerp(36, 44)}px`,
    "--admin-sidebar-item-px": `${lerp(8, 14)}px`,
    "--admin-sidebar-item-py": `${lerp(8, 10)}px`,
    "--admin-sidebar-gap": `${lerp(4, 8)}px`,
    "--admin-sidebar-nav-px": `${lerp(8, 12)}px`,
    "--admin-content-scale": String(getAdminContentScale(clamped)),
  };
}

export function applySidebarCssVars(element, width) {
  if (!element || !element.style || typeof element.style.setProperty !== "function") {
    return false;
  }
  const vars = buildSidebarCssVars(width);
  Object.entries(vars).forEach(([key, value]) => {
    element.style.setProperty(key, value);
  });
  return true;
}

export function readStoredSidebarWidth(storage) {
  if (!storage || typeof storage.getItem !== "function") {
    return ADMIN_SIDEBAR_DEFAULT_WIDTH;
  }
  try {
    const raw = storage.getItem(ADMIN_SIDEBAR_STORAGE_KEY);
    if (raw === null) return ADMIN_SIDEBAR_DEFAULT_WIDTH;
    const numeric = Number(raw);
    if (!Number.isFinite(numeric)) return ADMIN_SIDEBAR_DEFAULT_WIDTH;
    return clampSidebarWidth(numeric);
  } catch {
    return ADMIN_SIDEBAR_DEFAULT_WIDTH;
  }
}

export function writeStoredSidebarWidth(width, storage) {
  const clamped = clampSidebarWidth(width);
  if (!storage || typeof storage.setItem !== "function") return false;
  try {
    storage.setItem(ADMIN_SIDEBAR_STORAGE_KEY, String(clamped));
    return true;
  } catch {
    return false;
  }
}
