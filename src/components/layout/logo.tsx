import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The official JustGreenTz mark (the "JG" monogram with a leaf), cut from the logo
 * file the organization supplied: public/brand/logo.png is the full logo with the
 * wordmark, jg-mark.png the mark alone and jg-mark-light.png the same shape in
 * sand for dark backgrounds, where the green would not stand out.
 */
export function LogoMark({
  onDark,
  className,
}: {
  onDark?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={onDark ? "/brand/jg-mark-light.png" : "/brand/jg-mark.png"}
      alt=""
      width={240}
      height={183}
      className={cn("h-9 w-auto shrink-0", className)}
    />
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
