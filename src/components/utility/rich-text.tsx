import { ExternalLink } from "lucide-react";
import { PortableText, type PortableTextComponents } from "next-sanity";
import { CmsImage, type CmsImageData } from "@/components/media/cms-image";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const linkClasses =
  "font-bold text-leaf-700 underline underline-offset-4 hover:text-forest-900";

function buildComponents(
  locale: string,
  linkCardLabel: string,
): PortableTextComponents {
  return {
    block: {
      normal: ({ children }) => <p className="mt-5 first:mt-0">{children}</p>,
      h2: ({ children }) => (
        <h2 className="mt-12 type-h2 text-forest-900 first:mt-0">{children}</h2>
      ),
      h3: ({ children }) => (
        <h3 className="mt-8 type-h3 text-forest-900 first:mt-0">{children}</h3>
      ),
      blockquote: ({ children }) => (
        <blockquote className="mt-8 border-l-4 border-leaf-700 pl-5 type-h3 text-forest-900">
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => (
        <ul className="mt-5 list-disc space-y-2 pl-6">{children}</ul>
      ),
      number: ({ children }) => (
        <ol className="mt-5 list-decimal space-y-2 pl-6">{children}</ol>
      ),
    },
    marks: {
      link: ({ children, value }) => {
        const href = typeof value?.href === "string" ? value.href : "#";
        return href.startsWith("/") ? (
          <Link href={href} className={linkClasses}>
            {children}
          </Link>
        ) : (
          <a href={href} className={linkClasses} rel="noopener noreferrer">
            {children}
          </a>
        );
      },
    },
    types: {
      imageWithAlt: ({ value }) => {
        const image = value as {
          image?: { asset?: { _ref: string } };
          alt?: Record<string, string>;
          caption?: Record<string, string>;
        };
        const caption = image.caption?.[locale] ?? image.caption?.en;
        const data: CmsImageData = {
          asset: image.image?.asset ?? null,
          alt: image.alt?.[locale] ?? image.alt?.en ?? "",
        };
        return (
          <figure className="mt-8">
            <CmsImage
              image={data}
              placeholderLabel={data?.alt ?? ""}
              ratio="3/2"
              sizes="(min-width: 768px) 720px, 100vw"
              className="rounded-md"
            />
            {caption && (
              <figcaption className="mt-2 type-small text-ink-600">
                {caption}
              </figcaption>
            )}
          </figure>
        );
      },
      // A plain link card: no third-party embed scripts are loaded (SPEC §17).
      embed: ({ value }) => {
        const { url, caption } = value as { url?: string; caption?: string };
        if (!url) return null;
        return (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 flex min-h-14 items-center justify-between gap-4 rounded-md bg-white p-5 font-bold text-forest-900 shadow-card hover:underline"
          >
            <span>{caption || linkCardLabel}</span>
            <ExternalLink
              aria-hidden
              strokeWidth={1.75}
              className="size-5 shrink-0 text-leaf-700"
            />
          </a>
        );
      },
    },
  };
}

type Blocks = Parameters<typeof PortableText>[0]["value"];

/** Portable Text renderer for CMS rich text. Renders nothing when the value is empty. */
export function RichText({
  value,
  locale,
  linkCardLabel,
  className,
}: {
  value: unknown;
  locale: string;
  linkCardLabel: string;
  className?: string;
}) {
  if (!Array.isArray(value) || value.length === 0) return null;
  return (
    <div className={cn("max-w-[68ch] type-body-lg text-ink-900", className)}>
      <PortableText
        value={value as Blocks}
        components={buildComponents(locale, linkCardLabel)}
      />
    </div>
  );
}

export const hasRichText = (value: unknown): boolean =>
  Array.isArray(value) && value.length > 0;
