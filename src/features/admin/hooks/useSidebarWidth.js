import { useEffect, useState } from "react";
import {
  ADMIN_SIDEBAR_DEFAULT_WIDTH,
  clampSidebarWidth,
  readStoredSidebarWidth,
  writeStoredSidebarWidth,
} from "@/features/admin/sidebarLayout";

// Lebar sidebar, diingat di browser.
export default function useSidebarWidth() {
  const [width, setWidth] = useState(ADMIN_SIDEBAR_DEFAULT_WIDTH);
  useEffect(() => setWidth(readStoredSidebarWidth(window.localStorage)), []);

  function change(next) {
    const clamped = clampSidebarWidth(next);
    setWidth(clamped);
    writeStoredSidebarWidth(clamped, window.localStorage);
  }

  return [width, change, () => change(ADMIN_SIDEBAR_DEFAULT_WIDTH)];
}
