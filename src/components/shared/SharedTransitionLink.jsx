"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/utils/viewTransition";

export function SharedTransitionLink({
  href,
  children,
  className,
  onClick,
  ...props
}) {
  const router = useRouter();
  const pathname = usePathname();
  const resolverRef = useRef(null);

  useEffect(() => {
    if (resolverRef.current) {
      resolverRef.current();
      resolverRef.current = null;
    }
  }, [pathname]);

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }

    const target = href.toString();
    if (target === pathname) return;

    e.preventDefault();

    if (
      typeof document !== "undefined" &&
      document.startViewTransition &&
      !prefersReducedMotion()
    ) {
      document.startViewTransition(
        () =>
          new Promise((resolve) => {
            resolverRef.current = resolve;
            router.push(target);
            setTimeout(() => {
              if (resolverRef.current) {
                resolverRef.current();
                resolverRef.current = null;
              }
            }, 300);
          }),
      );
    } else {
      router.push(target);
    }
  };

  return (
    <Link href={href} onClick={handleClick} className={className} {...props}>
      {children}
    </Link>
  );
}
