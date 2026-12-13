"use client";

import { useEffect, useRef, type ComponentProps } from "react";

/**
 * Scroll reveal: fade + 16px rise, once (SPEC §5.5). The hidden state only applies when
 * scripting is enabled and motion is welcome (see globals.css), so content is never lost.
 */
export function Reveal(props: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          element.dataset.reveal = "in";
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} data-reveal="pending" {...props} />;
}
