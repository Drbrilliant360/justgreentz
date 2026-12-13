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
 * is uploaded it renders the labelled placeholder — never a stock image.
 */
export function CmsImage({
  image,
  placeholderLabel,
  ratio = "4/3",
  sizes,
  priority,
  fill,
  className,
}: {
  image: CmsImageData | undefined;
  placeholderLabel: string;
  ratio?: keyof typeof ratios;
  sizes: string;
  priority?: boolean;
  /** Cover the positioned parent instead of using an aspect ratio (heroes). */
  fill?: boolean;
  className?: string;
}) {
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
        priority={priority}
        placeholder={image.lqip ? "blur" : "empty"}
        blurDataURL={image.lqip ?? undefined}
        className="object-cover"
      />
    </div>
  );
}
