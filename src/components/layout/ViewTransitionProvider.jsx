"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  getInternalTarget,
  prefersReducedMotion,
} from "@/lib/utils/viewTransition";

export default function ViewTransitionProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const finishRef = useRef(null);
  const runningRef = useRef(false);

  useEffect(() => {
    const finish = finishRef.current;
    if (!finish) return;
    finish();
  }, [pathname]);

  useEffect(() => {
    const handleClick = (event) => {
      if (event.defaultPrevented) return;
      const anchor = event.target?.closest?.("a[href]");
      if (!anchor) return;
      const target = getInternalTarget(anchor, event, window.location);
      if (!target) return;
      if (prefersReducedMotion()) return;
      if (typeof document.startViewTransition !== "function") return;

      event.preventDefault();

      if (runningRef.current) {
        router.push(target);
        return;
      }

      runningRef.current = true;
      let resolveTransition;
      let timer;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        runningRef.current = false;
        finishRef.current = null;
        clearTimeout(timer);
        resolveTransition();
      };

      const transitionPromise = new Promise((resolve) => {
        resolveTransition = resolve;
      });

      timer = setTimeout(finish, 1000);

      const transition = document.startViewTransition(() => {
        finishRef.current = finish;
        router.push(target);
        return transitionPromise;
      });

      transition.finished.then(
        () => {
          if (!finished) finish();
        },
        () => {
          if (!finished) finish();
        },
      );
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [router]);

  return children;
}
