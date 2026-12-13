import { Droplets } from "lucide-react";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";

/**
 * Home hero (SPEC §8.1 S1): full-viewport media with a forest gradient, text
 * bottom-left. `media` is a next/image (priority) or a PlaceholderImage.
 */
export function Hero({
  eyebrow,
  title,
  lede,
  media,
  actions,
  badge,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  media: ReactNode;
  actions: ReactNode;
  badge?: string;
}) {
  return (
    <section className="on-dark relative flex min-h-[90svh] items-end bg-forest-950 text-sand-50">
      <div className="absolute inset-0">{media}</div>
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-tr from-forest-950 from-30% via-forest-950/70 to-forest-950/0"
      />
      <Container className="relative pt-48 pb-16 md:pb-24">
        <p className="type-eyebrow text-lime-300">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl type-display">{title}</h1>
        <p className="mt-6 max-w-[68ch] type-body-lg text-sand-50">{lede}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div>
        {badge && (
          <Badge variant="outlineOnDark" className="mt-6">
            <Droplets aria-hidden strokeWidth={1.75} className="size-4" />
            {badge}
          </Badge>
        )}
      </Container>
    </section>
  );
}

/** Compact hero for inner pages (SPEC §8.2). */
export function PageHero({
  title,
  lede,
  children,
}: {
  title: string;
  lede?: string;
  children?: ReactNode;
}) {
  return (
    <section className="on-dark bg-forest-900 text-sand-50">
      <Container className="py-16 md:py-24">
        {children}
        <h1 className="max-w-3xl type-h1">{title}</h1>
        {lede && (
          <p className="mt-4 max-w-[68ch] type-body-lg text-mist-300">{lede}</p>
        )}
      </Container>
    </section>
  );
}
