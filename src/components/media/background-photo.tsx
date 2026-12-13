import Image from "next/image";
import type { PhotoSource } from "@/lib/constants/photos";
import { cn } from "@/lib/utils";

/**
 * Decorative full-bleed photo behind a section's content (the section must be
 * `relative isolate`). The text on top carries the meaning, so the alt is empty.
 */
export function BackgroundPhoto({
  photo,
  priority,
  className,
}: {
  photo: PhotoSource;
  /** Above the fold: preload it and fetch it first. */
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={photo.src}
      alt=""
      fill
      sizes="100vw"
      placeholder="blur"
      blurDataURL={photo.blurDataURL}
      className={cn("-z-10 object-cover", className)}
      {...(priority ? ({ preload: true, fetchPriority: "high" } as const) : {})}
    />
  );
}
