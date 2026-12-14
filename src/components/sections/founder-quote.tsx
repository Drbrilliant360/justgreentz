import { Section } from "@/components/layout/section";
import { CmsImage, type CmsImageData } from "@/components/media/cms-image";
import { personPhoto } from "@/lib/constants/photos";
import { LeafFrame } from "@/components/media/leaf-frame";

/** Home S6. Rendered only when there is a real quote (placeholders are stripped in production). */
export function FounderQuote({
  eyebrow,
  quote,
  name,
  role,
  photo,
}: {
  eyebrow: string;
  quote: string;
  name: string;
  role: string | null;
  photo: CmsImageData;
}) {
  return (
    <Section tone="sand-alt">
      <figure className="grid items-center gap-8 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-14">
        <LeafFrame animated className="max-md:max-w-56">
          <CmsImage
            image={photo}
            fallback={personPhoto(name)}
            placeholderLabel={name}
            ratio="4/5"
            sizes="(min-width: 768px) 288px, 224px"
          />
        </LeafFrame>
        <div>
          <p className="mb-4 type-eyebrow text-forest-900">{eyebrow}</p>
          <blockquote className="type-h2 text-forest-900">“{quote}”</blockquote>
          <figcaption className="mt-6">
            <span className="block type-h4 text-forest-900">{name}</span>
            {role && <span className="type-small text-ink-600">{role}</span>}
          </figcaption>
        </div>
      </figure>
    </Section>
  );
}
