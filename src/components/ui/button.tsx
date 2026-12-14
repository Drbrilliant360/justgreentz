import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/*
 * Hover lifts the button slightly with a soft shadow (pointer devices only; the lift is
 * skipped under reduced motion), and pressing settles it back down.
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-pill font-sans font-bold whitespace-nowrap transition-[color,background-color,border-color,scale,translate,box-shadow] duration-200 ease-brand hover:shadow-card-raised active:translate-y-0 active:scale-95 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none disabled:active:scale-100 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 aria-disabled:hover:translate-y-0 aria-disabled:hover:shadow-none motion-safe:hover:-translate-y-0.5 motion-reduce:active:scale-100 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-leaf-700 text-white hover:bg-forest-900 active:bg-forest-900",
        secondary:
          "bg-water-700 text-white hover:bg-water-800 active:bg-water-800",
        outline:
          "border-2 border-forest-900 bg-transparent text-forest-900 hover:bg-forest-900 hover:text-sand-50 active:bg-forest-900 active:text-sand-50",
        ghost:
          "bg-transparent text-forest-900 hover:bg-leaf-100 active:bg-leaf-100",
        onDark:
          "bg-lime-300 text-forest-900 hover:bg-sand-50 active:bg-sand-50",
      },
      size: {
        sm: "min-h-11 px-4 text-sm",
        md: "min-h-12 px-6 text-base",
        lg: "min-h-14 px-8 text-lg",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Shows a spinner and blocks further clicks while an action is running. */
    loading?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  asChild,
  type,
  loading,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const className_ = cn(buttonVariants({ variant, size }), className);
  if (asChild) {
    return (
      <Slot.Root className={className_} {...props}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <button
      className={className_}
      type={type ?? "button"}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <LoaderCircle aria-hidden className="animate-spin" />}
      {children}
    </button>
  );
}
