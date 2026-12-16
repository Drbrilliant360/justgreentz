import { ArrowRight, MapPin, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { LeafFrame } from "@/components/media/leaf-frame";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const cardBase =
  "group card-lift relative flex h-full flex-col bg-white shadow-card";
/** Makes the whole card clickable while keeping one focusable link. */
const stretched = "after:absolute after:inset-0 after:content-['']";
const cardLink = cn(
  stretched,
  "rounded-sm text-forest-900 underline-offset-4 group-hover:underline",
);

export function ProgramCard({
  title,
  summary,
  href,
  icon: Icon,
  image,
  cta,
}: {
  title: string;
  summary: string;
  href: string;
  icon: LucideIcon;
  image: ReactNode;
  cta: string;
}) {
  return (
    <article className={cn(cardBase, "rounded-leaf")}>
      <LeafFrame className="card-media">{image}</LeafFrame>
      <div className="flex flex-1 flex-col p-6">
        <Icon aria-hidden strokeWidth={1.75} className="size-6 text-leaf-700" />
        <h3 className="card-title mt-3 type-h3">
          <Link href={href} className={cardLink}>
            {title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-ink-600">{summary}</p>
        <p
          aria-hidden
          className="mt-4 inline-flex items-center gap-1.5 font-bold text-leaf-700"
        >
          {cta}
          <ArrowRight
            strokeWidth={1.75}
            className="size-5 transition-transform duration-150 ease-brand group-hover:translate-x-1"
          />
        </p>
      </div>
    </article>
  );
}

export function StoryCard({
  title,
  excerpt,
  href,
  category,
  date,
  dateTime,
  image,
}: {
  title: string;
  excerpt: string;
  href: string;
  category: string;
  date: string;
  dateTime: string;
  image: ReactNode;
}) {
  return (
    <article className={cn(cardBase, "overflow-hidden rounded-md")}>
      <div className="card-media overflow-hidden">{image}</div>
      <div className="flex flex-1 flex-col p-6">
        <Badge className="self-start">{category}</Badge>
        <h3 className="card-title mt-3 type-h3">
          <Link href={href} className={cardLink}>
            {title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-ink-600">{excerpt}</p>
        <time dateTime={dateTime} className="mt-4 type-small text-ink-600">
          {date}
        </time>
      </div>
    </article>
  );
}

export function EventCard({
  title,
  href,
  type,
  day,
  month,
  dateTime,
  when,
  place,
  seats,
}: {
  title: string;
  href: string;
  type: string;
  day: string;
  month: string;
  dateTime: string;
  when: string;
  place: string;
  seats?: string;
}) {
  return (
    <article className={cn(cardBase, "flex-row gap-5 rounded-md p-5")}>
      <time
        dateTime={dateTime}
        className="flex size-16 shrink-0 flex-col items-center justify-center rounded-sm bg-sun-400 text-ink-900"
      >
        <span className="font-display text-2xl leading-none font-extrabold">
          {day}
        </span>
        <span className="mt-1 type-eyebrow">{month}</span>
      </time>
      <div className="min-w-0">
        <Badge variant="water">{type}</Badge>
        <h3 className="card-title mt-2 type-h4">
          <Link href={href} className={cardLink}>
            {title}
          </Link>
        </h3>
        <p className="mt-1 type-small text-ink-600">{when}</p>
        <p className="mt-1 flex items-center gap-1 type-small text-ink-600">
          <MapPin aria-hidden strokeWidth={1.75} className="size-4 shrink-0" />
          {place}
        </p>
        {seats && (
          <p className="mt-2 type-small font-bold text-forest-900">{seats}</p>
        )}
      </div>
    </article>
  );
}

export function TeamCard({
  name,
  role,
  photo,
  children,
}: {
  name: string;
  role: string;
  photo: ReactNode;
  children?: ReactNode;
}) {
  return (
    <article>
      <LeafFrame>{photo}</LeafFrame>
      <h3 className="mt-4 type-h4 text-forest-900">{name}</h3>
      <p className="type-small text-ink-600">{role}</p>
      {children}
    </article>
  );
}

/** Greyscale until hover/focus; max height 48px (SPEC §8.1 S10). */
export function PartnerLogo({
  name,
  href,
  children,
}: {
  name: string;
  href?: string;
  children: ReactNode;
}) {
  const classes =
    // The filter sits on the image, not the wrapper, so the image can still blend its
    // white background into the page.
    "inline-flex h-12 min-w-11 items-center [&_img]:grayscale [&_img]:transition [&_img]:duration-250 [&_img]:ease-brand hover:[&_img]:grayscale-0 focus-visible:[&_img]:grayscale-0";
  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={name}
      className={classes}
    >
      {children}
    </a>
  ) : (
    <span className={classes}>{children}</span>
  );
}

export function ActionCard({
  title,
  text,
  href,
  icon: Icon,
}: {
  title: string;
  text: string;
  href: string;
  icon: LucideIcon;
}) {
  return (
    // Phones: icon, text and arrow in one row. From md up: stacked, as designed.
    <article
      className={cn(
        cardBase,
        "rounded-lg p-6 max-md:flex-row max-md:items-center max-md:gap-4 md:p-8",
      )}
    >
      <Icon
        aria-hidden
        strokeWidth={1.75}
        className="size-8 shrink-0 text-leaf-700"
      />
      <div className="flex flex-1 flex-col">
        <h3 className="card-title type-h3 md:mt-4">
          <Link href={href} className={cardLink}>
            {title}
          </Link>
        </h3>
        <p className="mt-1 flex-1 text-ink-600 md:mt-2">{text}</p>
      </div>
      <ArrowRight
        aria-hidden
        strokeWidth={1.75}
        className="size-6 shrink-0 text-leaf-700 transition-transform duration-150 ease-brand group-hover:translate-x-1 md:mt-6"
      />
    </article>
  );
}
