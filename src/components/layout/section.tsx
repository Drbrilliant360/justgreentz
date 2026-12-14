import type { ComponentProps, ReactNode } from "react";
import { Reveal } from "@/components/media/reveal";
import { cn } from "@/lib/utils";
import { Container } from "./container";

export type Tone = "sand" | "sand-alt" | "leaf" | "forest" | "water";

const toneClasses: Record<Tone, string> = {
  sand: "bg-sand-50 text-ink-900",
  "sand-alt": "bg-sand-200 text-ink-900",
  leaf: "bg-leaf-100 text-ink-900",
  forest: "on-dark bg-forest-900 text-sand-50",
  water: "on-dark bg-water-700 text-white",
};

export function Section({
  tone = "sand",
  className,
  children,
  contained = true,
  ...props
}: ComponentProps<"section"> & { tone?: Tone; contained?: boolean }) {
  return (
    <section
      className={cn("py-16 md:py-24 lg:py-32", toneClasses[tone], className)}
      {...props}
    >
      {contained ? (
        <Container>
          {/* The blocks of every section step into place in turn as it scrolls in. */}
          <Reveal variant="steps">{children}</Reveal>
        </Container>
      ) : (
        children
      )}
    </section>
  );
}

/**
 * Text colours per tone come from the approved contrast pairs in SPEC §5.2. On tinted
 * backgrounds leaf-700 fails AA, so the eyebrow falls back to forest-900.
 */
const eyebrowClasses: Record<Tone, string> = {
  sand: "text-leaf-700",
  "sand-alt": "text-forest-900",
  leaf: "text-forest-900",
  forest: "text-lime-300",
  water: "text-white",
};
const titleClasses: Record<Tone, string> = {
  sand: "text-forest-900",
  "sand-alt": "text-forest-900",
  leaf: "text-forest-900",
  forest: "text-sand-50",
  water: "text-white",
};
const ledeClasses: Record<Tone, string> = {
  sand: "text-ink-600",
  "sand-alt": "text-ink-600",
  leaf: "text-ink-600",
  forest: "text-mist-300",
  water: "text-white",
};

export function SectionHeading({
  eyebrow,
  title,
  lede,
  align = "left",
  tone = "sand",
  as: Heading = "h2",
  id,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  align?: "left" | "center";
  tone?: Tone;
  as?: "h1" | "h2";
  id?: string;
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "mb-10 max-w-[68ch] md:mb-14",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <p className={cn("mb-3 type-eyebrow", eyebrowClasses[tone])}>
          {eyebrow}
        </p>
      )}
      <Heading
        id={id}
        className={cn(
          Heading === "h1" ? "type-h1" : "type-h2",
          titleClasses[tone],
        )}
      >
        {title}
      </Heading>
      {lede && (
        <p className={cn("mt-4 type-body-lg", ledeClasses[tone])}>{lede}</p>
      )}
    </Reveal>
  );
}
