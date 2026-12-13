import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

const stroke = (order: number) => ({ "--d": order }) as CSSProperties;

/**
 * Decorative line drawings that draw themselves when scrolled into view: a leaf sprig
 * (green sections) and a flowing water line (blue sections). Purely decorative.
 */
export function LineArt({
  kind,
  className,
}: {
  kind: "leaf" | "water";
  className?: string;
}) {
  return (
    <Reveal
      variant="draw"
      aria-hidden
      className={cn("pointer-events-none", className)}
    >
      {kind === "leaf" ? (
        <svg
          viewBox="0 0 160 96"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-full w-full stroke-current"
        >
          <path pathLength="1" d="M4 88C40 84 92 64 156 8" />
          <path
            pathLength="1"
            style={stroke(1)}
            d="M44 78c-6-18 2-32 22-38 4 20-4 32-22 38Z"
          />
          <path
            pathLength="1"
            style={stroke(2)}
            d="M82 60c-4-18 6-30 26-34 2 20-8 30-26 34Z"
          />
          <path
            pathLength="1"
            style={stroke(3)}
            d="M118 36c-2-14 6-24 22-26 0 16-8 24-22 26Z"
          />
          <path
            pathLength="1"
            style={stroke(2)}
            d="M60 72c14 6 28 4 40-8-16-6-30-4-40 8Z"
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 320 48"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className="h-full w-full stroke-current"
        >
          <path
            pathLength="1"
            d="M4 16c26-16 52-16 78 0s52 16 78 0 52-16 78 0 52 16 78 0"
          />
          <path
            pathLength="1"
            style={stroke(1)}
            d="M4 34c26-16 52-16 78 0s52 16 78 0 52-16 78 0 52 16 78 0"
          />
        </svg>
      )}
    </Reveal>
  );
}
