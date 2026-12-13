import { Droplets } from "lucide-react";
import { Container } from "@/components/layout/container";
import { LineArt } from "@/components/media/line-art";
import { BackgroundPhoto } from "@/components/media/background-photo";
import { WaveDivider } from "@/components/media/wave-divider";
import type { PhotoSource } from "@/lib/constants/photos";
import { Button } from "@/components/ui/button";

/**
 * Home S5 / About: the water-blue band linking to the Blue Community profile. An
 * optional photo is multiplied into the blue, so it can only darken the band and
 * white text keeps at least the contrast it has on plain water-700.
 */
export function BlueCommunityBand({
  eyebrow,
  title,
  text,
  cta,
  href,
  externalLabel,
  from,
  image,
}: {
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  externalLabel: string;
  from: "sand-50" | "sand-200" | "forest-900" | "leaf-100";
  image?: PhotoSource;
}) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-water-700 text-white">
      {image && (
        <BackgroundPhoto
          photo={image}
          className="opacity-70 mix-blend-multiply grayscale"
        />
      )}
      <WaveDivider from={from} />
      <Container className="grid items-center gap-8 py-16 md:grid-cols-[auto_1fr] md:gap-12 md:py-24">
        <span
          aria-hidden
          className="flex size-24 items-center justify-center rounded-pill bg-water-800 md:size-32"
        >
          <Droplets strokeWidth={1.75} className="size-12 md:size-16" />
        </span>
        <div>
          <LineArt kind="water" className="mb-6 h-8 w-48 text-water-100" />
          <p className="type-eyebrow">{eyebrow}</p>
          <h2 className="mt-3 type-h2">{title}</h2>
          <p className="mt-4 max-w-[68ch] type-body-lg">{text}</p>
          <Button asChild variant="onDark" className="mt-6">
            <a href={href} target="_blank" rel="noopener noreferrer">
              {cta}
              <span className="sr-only"> ({externalLabel})</span>
            </a>
          </Button>
        </div>
      </Container>
    </section>
  );
}
