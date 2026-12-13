import Image from "next/image";
import { urlFor } from "@/lib/sanity/image";
import { cn } from "@/lib/utils";
import { PlaceholderImage } from "./placeholder-image";

export type CmsImageData = {
  alt?: string | null;
  asset?: { _ref: string } | null;
  hotspot?: unknown;
  crop?: unknown;
  width?: number | null;
  height?: number | null;
  lqip?: string | null;
} | null;

const ratios = {
  "1/1": 1,
  "4/3": 4 / 3,
  "3/2": 3 / 2,
  "16/9": 16 / 9,
  "4/5": 4 / 5,
} as const;
const ratioClasses = {
  "1/1": "aspect-square",
  "4/3": "aspect-4/3",
  "3/2": "aspect-3/2",
  "16/9": "aspect-video",
  "4/5": "aspect-4/5",
} as const;

/**
 * A CMS photo via next/image (AVIF/WebP, hotspot-aware crop, blur-up). Until a photo
 * is uploaded it shows the `fallback` photo when one is given (a JGTZ photo, or a
 * credited landscape from `naturePhotos`), otherwise the labelled placeholder.
 */
export function CmsImage({
  image,
  placeholderLabel,
  fallback,
  ratio = "4/3",
  sizes,
  priority,
  fill,
  className,
}: {
  image: CmsImageData | undefined;
  placeholderLabel: string;
  /** A local photo shown while the CMS has none. */
  fallback?: { src: string; alt: string; blurDataURL?: string };
  ratio?: keyof typeof ratios;
  sizes: string;
  /** Above-the-fold (LCP) image: preload it and fetch it first. */
  priority?: boolean;
  /** Cover the positioned parent instead of using an aspect ratio (heroes). */
  fill?: boolean;
  className?: string;
}) {
  const loading = priority
    ? ({ preload: true, fetchPriority: "high" } as const)
    : {};

  if (!image?.asset && fallback) {
    return (
      <div
        className={cn(
          "relative overflow-hidden",
          fill ? "h-full" : ratioClasses[ratio],
          className,
        )}
      >
        <Image
          src={fallback.src}
          alt={fallback.alt}
          fill
          sizes={sizes}
          placeholder={fallback.blurDataURL ? "blur" : "empty"}
          blurDataURL={fallback.blurDataURL}
          className="object-cover"
          {...loading}
        />
      </div>
    );
  }
  if (!image?.asset) {
    return (
      <PlaceholderImage
        label={placeholderLabel}
        ratio={fill ? "fill" : ratio}
        tone={fill ? "forest" : "sand"}
        className={className}
      />
    );
  }
  const source = {
    asset: image.asset,
    hotspot: image.hotspot,
    crop: image.crop,
  };
  const width = fill ? 1920 : 1200;
  const height = fill ? 1280 : Math.round(width / ratios[ratio]);
  const src = urlFor(source)
    .width(width)
    .height(height)
    .fit("crop")
    .quality(priority ? 70 : 65)
    .url();

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        fill ? "h-full" : ratioClasses[ratio],
        className,
      )}
    >
      <Image
        src={src}
        alt={image.alt ?? ""}
        fill
        sizes={sizes}
        placeholder={image.lqip ? "blur" : "empty"}
        blurDataURL={image.lqip ?? undefined}
        className="object-cover"
        {...loading}
      />
    </div>
  );
}
