import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const ratios = {
  "1/1": "aspect-square",
  "4/3": "aspect-4/3",
  "3/2": "aspect-3/2",
  "16/9": "aspect-video",
  "4/5": "aspect-4/5",
  fill: "h-full",
} as const;

/**
 * Tokenized sand block with a label, used until JGTZ supplies real photos
 * (CLAUDE.md §5). Never replace with stock or web photos.
 */
export function PlaceholderImage({
  label,
  ratio = "4/3",
  tone = "sand",
  className,
}: {
  label: string;
  ratio?: keyof typeof ratios;
  tone?: "sand" | "forest";
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "flex w-full flex-col items-center justify-center gap-2 p-4 text-center",
        tone === "sand"
          ? "border border-ink-600/20 bg-sand-200 text-ink-600"
          : "bg-forest-900 text-mist-300",
        ratios[ratio],
        className,
      )}
    >
      <ImageIcon aria-hidden strokeWidth={1.75} className="size-6" />
      <span aria-hidden className="type-small">
        {label}
      </span>
    </div>
  );
}
