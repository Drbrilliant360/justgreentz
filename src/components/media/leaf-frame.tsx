import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

/**
 * Signature "leaf corner" frame for featured images. Max 2 per viewport (SPEC §5.4).
 * With `animated`, the photo is uncovered as it scrolls into view and drifts slightly
 * while scrolling — for photos below the first screen only.
 */
export function LeafFrame({
  className,
  animated,
  ...props
}: ComponentProps<"div"> & { animated?: boolean }) {
  const classes = cn("overflow-hidden rounded-leaf", className);
  return animated ? (
    <Reveal variant="wipe" className={cn(classes, "parallax")} {...props} />
  ) : (
    <div className={classes} {...props} />
  );
}
