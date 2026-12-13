import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The official JustGreenTz mark (hands holding the globe and a seedling), cut from the
 * logo file the organization supplied: public/brand/logo.png is the full logo,
 * logo-mark.png the mark alone. The mark is green, so on dark backgrounds it sits on a
 * white disc to stay visible.
 */
export function LogoMark({
  onDark,
  className,
}: {
  onDark?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-pill",
        onDark && "bg-white",
        className,
      )}
    >
      <Image
        src="/brand/logo-mark.png"
        alt=""
        width={86}
        height={86}
        className={onDark ? "size-9" : "size-11"}
      />
    </span>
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
      <LogoMark onDark={onDark} />
      <span
        translate="no"
        className={cn(
          "font-display text-xl font-extrabold tracking-tight",
          onDark ? "text-sand-50" : "text-leaf-700",
        )}
      >
        JustGreenTz
      </span>
    </span>
  );
}
