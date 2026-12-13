"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// If the next page never arrives (connection lost), stop claiming progress.
const GIVE_UP_MS = 15_000;

/**
 * Thin bar at the top of the window while the next page loads, so a tap on any link
 * gets an immediate response on slow mobile data. It starts on the click and ends when
 * the address changes.
 */
export function NavigationProgress({ label }: { label: string }) {
  const pathname = usePathname();
  // The page the visitor was on when they clicked; the bar shows until it changes.
  const [leaving, setLeaving] = useState<string | null>(null);
  const current = useRef(pathname);
  useEffect(() => {
    current.current = pathname;
  }, [pathname]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function onClick(event: MouseEvent) {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const link =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // same page, hash or filter
      setLeaving(current.current);
      clearTimeout(timer);
      timer = setTimeout(() => setLeaving(null), GIVE_UP_MS);
    }
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      clearTimeout(timer);
    };
  }, []);

  if (leaving === null || leaving !== pathname) return null;

  return (
    <div
      role="progressbar"
      aria-label={label}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 bg-leaf-100"
    >
      <div className="nav-progress h-full bg-lime-300" />
    </div>
  );
}
