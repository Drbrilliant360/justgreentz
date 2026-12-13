import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import {
  Section,
  SectionHeading,
  type Tone,
} from "@/components/layout/section";
import { BackgroundPhoto } from "@/components/media/background-photo";
import { RichText } from "@/components/utility/rich-text";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { PhotoSource } from "@/lib/constants/photos";
import { formatMonthYear } from "@/lib/utils";

/**
 * Closing call-to-action band used at the bottom of inner pages. With `image`, a
 * landscape sits behind the same forest overlay as the page hero, dark behind the
 * text so the copy keeps AA contrast.
 */
export function CtaBand({
  title,
  text,
  cta,
  href,
  image,
}: {
  title: string;
  text?: string;
  cta: string;
  href: string;
  image?: PhotoSource;
}) {
  return (
    <Section
      tone="forest"
      className="relative isolate overflow-hidden py-16 md:py-24 lg:py-28"
    >
      {image && (
        <>
          <BackgroundPhoto photo={image} />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-forest-950/85 md:bg-transparent md:bg-linear-to-r md:from-forest-950 md:from-35% md:via-forest-950/80 md:via-65% md:to-forest-950/40"
          />
        </>
      )}
      <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="type-h2 text-sand-50">{title}</h2>
          {text && <p className="mt-2 type-body-lg text-mist-300">{text}</p>}
        </div>
        <Button asChild size="lg" variant="onDark">
          <Link href={href}>{cta}</Link>
        </Button>
      </div>
    </Section>
  );
}

export type Milestone = {
  _key: string;
  date: string | null;
  title: string | null;
  text: string | null;
};

/** Vertical timeline shared by About and Impact. */
export function Timeline({
  milestones,
  locale,
}: {
  milestones: Milestone[];
  locale: string;
}) {
  const shown = milestones.filter(
    (milestone) => milestone.title && milestone.date,
  );
  if (shown.length === 0) return null;
  return (
    <ol className="border-l-2 border-leaf-700">
      {shown.map((milestone) => (
        <li key={milestone._key} className="relative pb-8 pl-6 last:pb-0">
          <span
            aria-hidden
            className="absolute top-1.5 -left-1.75 size-3 rounded-pill bg-leaf-700"
          />
          <time
            dateTime={milestone.date ?? undefined}
            className="type-eyebrow text-ink-600"
          >
            {formatMonthYear(milestone.date ?? "", locale)}
          </time>
          <h3 className="mt-1 type-h4 text-forest-900">{milestone.title}</h3>
          {milestone.text && (
            <p className="mt-1 max-w-[68ch] text-ink-600">{milestone.text}</p>
          )}
        </li>
      ))}
    </ol>
  );
}

export type FaqData = { _id: string; question: string | null; answer: unknown };

export function FaqSection({
  faqs,
  title,
  locale,
  linkCardLabel,
  tone = "sand",
}: {
  faqs: FaqData[];
  title: string;
  locale: string;
  linkCardLabel: string;
  tone?: Tone;
}) {
  const shown = faqs.filter((faq) => faq.question);
  if (shown.length === 0) return null;
  return (
    <Section tone={tone}>
      <SectionHeading tone={tone} title={title} />
      <div className="max-w-3xl">
        <Accordion
          items={shown.map((faq) => ({
            id: faq._id,
            question: faq.question,
            answer: (
              <RichText
                value={faq.answer}
                locale={locale}
                linkCardLabel={linkCardLabel}
                className="type-body"
              />
            ),
          }))}
        />
      </div>
    </Section>
  );
}

/** Text link with an arrow, for "All news →" style section links. */
export function ArrowLink({
  href,
  children,
  onDark,
}: {
  href: string;
  children: ReactNode;
  onDark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group mt-10 inline-flex min-h-11 items-center gap-1.5 font-bold underline-offset-4 hover:underline ${onDark ? "text-lime-300" : "text-forest-900"}`}
    >
      {children}
      <ArrowRight
        aria-hidden
        strokeWidth={1.75}
        className="size-5 transition-transform duration-150 ease-brand group-hover:translate-x-1"
      />
    </Link>
  );
}
