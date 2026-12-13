import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const fieldClasses =
  "ease-brand block min-h-12 w-full rounded-sm border border-ink-600 bg-white px-4 py-2.5 text-base text-ink-900 transition-colors duration-150 placeholder:text-ink-600 hover:border-forest-900 disabled:cursor-not-allowed disabled:bg-sand-200 aria-invalid:border-2 aria-invalid:border-danger-700";

export function Input({
  className,
  type = "text",
  ...props
}: ComponentProps<"input">) {
  return (
    <input type={type} className={cn(fieldClasses, className)} {...props} />
  );
}

export function Textarea({
  className,
  rows = 5,
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      rows={rows}
      className={cn(fieldClasses, "resize-y", className)}
      {...props}
    />
  );
}

/** Native select: the most reliable picker on mid-range Android phones. */
export function Select({
  className,
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select
        className={cn(fieldClasses, "appearance-none pr-11", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        strokeWidth={1.75}
        className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2 text-ink-900"
      />
    </span>
  );
}

/** Tanzanian mobile number input; validate with `normalizeTzPhone` (SPEC §11.1). */
export function PhoneInput(props: ComponentProps<"input">) {
  return <Input type="tel" inputMode="tel" autoComplete="tel" {...props} />;
}
