import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Section } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { toLocale } from "@/i18n/locale";
import {
  naturePhotos,
  plainHeroPhotos,
  type NaturePhotoKey,
} from "@/lib/constants/nature-photos";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Pages.credits" });
  return pageMetadata({
    title: t("title"),
    description: t("lede"),
    path: "/credits",
    locale,
  });
}

const linkClasses =
  "text-leaf-700 underline underline-offset-4 hover:text-forest-900";

/**
 * Attribution for the Creative Commons landscapes in `naturePhotos`. Their licences
 * require the author, the licence and a link to the original wherever they are used.
 */
export default async function CreditsPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations();
  const keys = Object.keys(naturePhotos) as NaturePhotoKey[];

  return (
    <>
      <PageHero
        title={t("Pages.credits.title")}
        lede={t("Pages.credits.lede")}
        image={naturePhotos[plainHeroPhotos.credits]}
      />
      <Section>
        <p className="max-w-[68ch] type-body-lg text-ink-600">
          {t("Credits.intro")}
        </p>
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {keys.map((key) => {
            const photo = naturePhotos[key];
            const caption = t(`Nature.${key}`);
            return (
              <li key={key}>
                <figure>
                  <div className="relative aspect-3/2 overflow-hidden rounded-md">
                    <Image
                      src={photo.src}
                      alt={caption}
                      fill
                      sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                      placeholder="blur"
                      blurDataURL={photo.blurDataURL}
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3">
                    <p className="type-h4 text-forest-900">{caption}</p>
                    <p className="mt-1 type-small text-ink-600">
                      {t("Credits.by", { author: photo.credit.author })}
                      {" · "}
                      <a
                        href={photo.credit.licenseUrl}
                        target="_blank"
                        rel="noopener noreferrer license"
                        className={linkClasses}
                      >
                        {photo.credit.license}
                        <span className="sr-only">
                          {" "}
                          ({t("Common.externalLink")})
                        </span>
                      </a>
                      {" · "}
                      <a
                        href={photo.credit.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClasses}
                      >
                        {t("Credits.source")}
                        <span className="sr-only">
                          {" "}
                          — {caption} ({t("Common.externalLink")})
                        </span>
                      </a>
                    </p>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
        <p className="mt-10 max-w-[68ch] type-small text-ink-600">
          {t("Credits.changes")}
        </p>
      </Section>
    </>
  );
}
