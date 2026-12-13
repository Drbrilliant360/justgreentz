import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs leading-tight font-bold",
  {
    variants: {
      variant: {
        leaf: "bg-leaf-100 text-forest-900",
        water: "bg-water-100 text-water-800",
        sun: "bg-sun-400 text-ink-900",
        dark: "bg-forest-900 text-sand-50",
        outlineOnDark: "border border-sand-50/40 text-sand-50",
      },
    },
    defaultVariants: { variant: "leaf" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
