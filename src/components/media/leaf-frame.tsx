import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Signature "leaf corner" frame for featured images. Max 2 per viewport (SPEC §5.4). */
export function LeafFrame({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("overflow-hidden rounded-leaf", className)} {...props} />
  );
}
