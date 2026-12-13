"use client";

import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Before/after comparison driven by a native range input, so it works with keyboard,
 * touch and screen readers out of the box (SPEC §8.4).
 */
export function BeforeAfterSlider({
  before,
  after,
  labels,
  className,
}: {
  before: ReactNode;
  after: ReactNode;
  labels: { slider: string; before: string; after: string };
  className?: string;
}) {
  const [position, setPosition] = useState(50);

  return (
    <div className={cn("overflow-hidden rounded-leaf", className)}>
      <div className="relative aspect-4/3 select-none">
        <div className="absolute inset-0">{after}</div>
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          {before}
        </div>
        <div
          aria-hidden
          className="absolute inset-y-0 w-0.5 bg-sand-50"
          style={{ left: `${position}%` }}
        />
        <Badge variant="dark" className="absolute top-3 left-3">
          {labels.before}
        </Badge>
        <Badge variant="sun" className="absolute top-3 right-3">
          {labels.after}
        </Badge>
      </div>
      <div className="bg-sand-200 px-4 py-2">
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={labels.slider}
          className="h-11 w-full cursor-ew-resize accent-leaf-700"
        />
      </div>
    </div>
  );
}
