import { ProgramCard } from "@/components/cards/cards";
import { CmsImage, type CmsImageData } from "@/components/media/cms-image";
import { Reveal } from "@/components/media/reveal";
import type { Photo } from "@/lib/constants/photos";
import { iconByName } from "@/lib/icons";

export type ProgramCardData = {
  _id: string;
  slug: string | null;
  title: string | null;
  summary: string | null;
  icon: string | null;
  image: CmsImageData;
};

/** Program cards: 1 column on phones, 2 on tablets, 3 on desktop (5 cards → 3 + 2 centred). */
export function ProgramsGrid({
  programs,
  cta,
  fallbacks = {},
}: {
  programs: ProgramCardData[];
  cta: string;
  /** JGTZ photo per program slug, shown until the CMS has one. */
  fallbacks?: Partial<Record<string, Photo>>;
}) {
  return (
    <ul className="flex flex-wrap justify-center gap-6 md:gap-8">
      {programs.map((program, index) => (
        <li
          key={program._id}
          className="w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.34rem)]"
        >
          <Reveal index={index % 3} className="h-full">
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
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

export const publishablePrograms = (
  programs: ProgramCardData[] | null | undefined,
) => (programs ?? []).filter((program) => program.title && program.slug);
