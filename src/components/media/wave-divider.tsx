import { cn } from "@/lib/utils";

const fills = {
  "sand-50": "fill-sand-50",
  "sand-200": "fill-sand-200",
  "leaf-100": "fill-leaf-100",
  "forest-900": "fill-forest-900",
  "water-700": "fill-water-700",
} as const;

/**
 * Water-motif divider between green and blue sections. Place it at the top of the
 * section it flows into: `from` is the previous section's colour.
 */
export function WaveDivider({
  from,
  flip,
  className,
}: {
  from: keyof typeof fills;
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1440 64"
      preserveAspectRatio="none"
      aria-hidden
      className={cn(
        "block h-8 w-full md:h-16",
        fills[from],
        flip && "-scale-x-100",
        className,
      )}
    >
      <path d="M0 0h1440v24c-120 28-240 40-360 24S840 8 720 16 480 60 360 56 120 28 0 40V0Z" />
    </svg>
  );
}
