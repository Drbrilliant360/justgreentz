import { ProgramCard } from "@/components/cards/cards";
import { CmsImage, type CmsImageData } from "@/components/media/cms-image";
import { Reveal } from "@/components/media/reveal";
import type { Photo } from "@/lib/constants/photos";
import { iconByName } from "@/lib/icons";
import { cn } from "@/lib/utils";

export type ProgramCardData = {
  _id: string;
  slug: string | null;
  title: string | null;
  summary: string | null;
  icon: string | null;
  image: CmsImageData;
};

/**
 * Program cards: 1 column on phones, 2 on tablets, 3 on desktop (5 cards → 3 + 2
 * centred). With `scrollOnMobile` phones get a horizontal scroll-snap strip with the
 * next card peeking in, so a long list does not push the rest of the page down.
 */
export function ProgramsGrid({
  programs,
  cta,
  fallbacks = {},
  scrollOnMobile,
}: {
  programs: ProgramCardData[];
  cta: string;
  /** JGTZ photo per program slug, shown until the CMS has one. */
  fallbacks?: Partial<Record<string, Photo>>;
  scrollOnMobile?: boolean;
}) {
  // In the mobile swipe strip, cards start off-screen sideways and would never be
  // scrolled into view vertically, so the strip is revealed as one piece.
  const Card = scrollOnMobile ? "div" : Reveal;
  const list = (
    <ul
      className={cn(
        "flex gap-6 md:flex-wrap md:justify-center md:gap-8",
        scrollOnMobile
          ? "-mx-5 snap-x snap-mandatory overflow-x-auto px-5 pb-4 md:mx-0 md:overflow-visible md:px-0 md:pb-0"
          : "flex-wrap justify-center",
      )}
    >
      {programs.map((program, index) => (
        <li
          key={program._id}
          className={cn(
            "md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.34rem)]",
            scrollOnMobile ? "w-[82%] shrink-0 snap-start" : "w-full",
          )}
        >
          <Card
            {...(scrollOnMobile ? {} : { index: index % 3 })}
            className="h-full"
          >
            <ProgramCard
              title={program.title ?? ""}
              summary={program.summary ?? ""}
              href={`/our-work/${program.slug}`}
              icon={iconByName(program.icon)}
              cta={cta}
              image={
                <CmsImage
                  image={program.image}
                  placeholderLabel={program.title ?? ""}
                  fallback={fallbacks[program.slug ?? ""]}
                  sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"
                />
              }
            />
          </Card>
        </li>
      ))}
    </ul>
  );
  return scrollOnMobile ? <Reveal>{list}</Reveal> : list;
}

export const publishablePrograms = (
  programs: ProgramCardData[] | null | undefined,
) => (programs ?? []).filter((program) => program.title && program.slug);
