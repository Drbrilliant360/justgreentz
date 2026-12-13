import { cn } from "@/lib/utils";

/**
 * PLACEHOLDER brand mark (leaf + water drop) until JGTZ supplies the real logo
 * (SPEC §23). Replace this component and public/brand/* — nothing else changes.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-10", className)}>
      <path
        d="M20 3C10 6 5 14 5 22c0 8 6 15 15 15V3Z"
        className="fill-leaf-500"
      />
      <path
        d="M20 3c10 3 15 11 15 19 0 8-6 15-15 15V3Z"
        className="fill-water-700"
      />
      <path
        d="M20 9v28"
        strokeWidth="1.75"
        strokeLinecap="round"
        className="stroke-sand-50"
      />
      <path
        d="M20 22l-7-6M20 29l-8-6M20 22l7-6M20 29l8-6"
        strokeWidth="1.25"
        strokeLinecap="round"
        className="stroke-sand-50/70"
      />
    </svg>
  );
}

export function Logo({
  onDark,
  className,
}: {
  onDark?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span
        translate="no"
        className={cn(
          "font-display text-xl font-extrabold tracking-tight",
          onDark ? "text-sand-50" : "text-forest-900",
        )}
      >
        JustGreen
        <span className={onDark ? "text-lime-300" : "text-leaf-700"}>Tz</span>
      </span>
    </span>
  );
}
