import { useEffect, useRef, useState } from "react";
import { ADMIN_SIDEBAR_DEFAULT_WIDTH, ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH, ADMIN_SIDEBAR_KEYBOARD_LARGE_STEP, ADMIN_SIDEBAR_KEYBOARD_STEP, ADMIN_SIDEBAR_MAX_WIDTH, ADMIN_SIDEBAR_MIN_WIDTH, applySidebarCssVars, clampSidebarWidth } from "@/features/admin/sidebarLayout";

// Geser, keyboard, dan reset lebar sidebar.
export default function useSidebarResize({ width, shellRef, onWidthChange, onReset }) {
  const [expanded, setExpanded] = useState(
    () => clampSidebarWidth(width) >= ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH,
  );
  const expandedRef = useRef(expanded);
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);
  const liveWidth = useRef(clampSidebarWidth(width));
  const frame = useRef(null);
  const pendingX = useRef(null);

  function applyLiveWidth(next) {
    const clamped = clampSidebarWidth(next);
    liveWidth.current = clamped;
    if (shellRef?.current) applySidebarCssVars(shellRef.current, clamped);
    const nextExpanded = clamped >= ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH;
    if (expandedRef.current !== nextExpanded) {
      expandedRef.current = nextExpanded;
      setExpanded(nextExpanded);
    }
  }

  useEffect(() => {
    const next = clampSidebarWidth(width);
    liveWidth.current = next;
    if (shellRef?.current) applySidebarCssVars(shellRef.current, next);
    const nextExpanded = next >= ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH;
    if (expandedRef.current !== nextExpanded) {
      expandedRef.current = nextExpanded;
      setExpanded(nextExpanded);
    }
  }, [width, shellRef]);

  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      shellRef?.current?.classList.remove("is-resizing");
    },
    [shellRef],
  );

  function flushPointerWidth() {
    frame.current = null;
    if (!drag.current || pendingX.current === null) return;
    const clientX = pendingX.current;
    pendingX.current = null;
    applyLiveWidth(drag.current.startWidth + (clientX - drag.current.startX));
  }

  function handlePointerDown(e) {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = {
      startX: e.clientX,
      startWidth: clampSidebarWidth(liveWidth.current),
    };
    shellRef?.current?.classList.add("is-resizing");
    setDragging(true);
  }

  function handlePointerMove(e) {
    if (!drag.current) return;
    pendingX.current = e.clientX;
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(flushPointerWidth);
  }

  function handlePointerEnd(e) {
    if (!drag.current) return;
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    if (e.type !== "pointercancel") {
      const clientX = pendingX.current ?? e.clientX;
      if (typeof clientX === "number") {
        applyLiveWidth(drag.current.startWidth + (clientX - drag.current.startX));
      }
    }
    pendingX.current = null;
    drag.current = null;
    shellRef?.current?.classList.remove("is-resizing");
    setDragging(false);
    onWidthChange(liveWidth.current);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function handleKeyDown(e) {
    const step = e.shiftKey
      ? ADMIN_SIDEBAR_KEYBOARD_LARGE_STEP
      : ADMIN_SIDEBAR_KEYBOARD_STEP;
    let next = null;
    if (e.key === "ArrowLeft") next = liveWidth.current - step;
    else if (e.key === "ArrowRight") next = liveWidth.current + step;
    else if (e.key === "Home") next = ADMIN_SIDEBAR_MIN_WIDTH;
    else if (e.key === "End") next = ADMIN_SIDEBAR_MAX_WIDTH;
    if (next === null) return;
    e.preventDefault();
    applyLiveWidth(next);
    onWidthChange(clampSidebarWidth(next));
  }

  function handleReset() {
    applyLiveWidth(ADMIN_SIDEBAR_DEFAULT_WIDTH);
    onReset?.();
  }

  return { expanded, dragging, liveWidth, handlePointerDown, handlePointerMove, handlePointerEnd, handleKeyDown, handleReset };
}
