import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Content container: max 1200px, or 1440px for full-bleed media (SPEC §5.4). */
export function Container({
  className,
  wide,
  ...props
}: ComponentProps<"div"> & { wide?: boolean }) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 md:px-8",
        wide ? "max-w-[1440px]" : "max-w-[1200px]",
        className,
      )}
      {...props}
    />
  );
}
