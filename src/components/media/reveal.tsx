"use client";

import {
  useEffect,
  useRef,
  type ComponentProps,
  type CSSProperties,
} from "react";

/**
 * Scroll reveal, once (SPEC §5.5). The hidden state only applies when scripting is
 * enabled and motion is welcome (see globals.css), so content is never lost.
 *
 * - default: fade + 16px rise; `index` staggers siblings in a row or grid
 * - `wipe`: uncovers a photo from the left
 * - `draw`: line art inside draws itself
 * - `steps`: the blocks inside step down into place one after another
 */
export function Reveal({
  variant,
  index,
  style,
  ...props
}: ComponentProps<"div"> & {
  variant?: "wipe" | "draw" | "steps";
  index?: number;
}) {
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

  return (
    <div
      ref={ref}
      data-reveal="pending"
      data-variant={variant}
      style={index ? ({ "--i": index, ...style } as CSSProperties) : style}
      {...props}
    />
  );
}
