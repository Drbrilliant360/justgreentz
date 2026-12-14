import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { Section, SectionHeading } from "@/components/layout/section";
import { CmsImage } from "@/components/media/cms-image";
import { LeafFrame } from "@/components/media/leaf-frame";
import { PageHero } from "@/components/sections/hero";
import {
  ImpactCounters,
  publishableStats,
} from "@/components/sections/impact-counters";
import { CtaBand } from "@/components/sections/page-sections";
import { publishablePrograms } from "@/components/sections/programs-grid";
import { publishablePosts, StoryList } from "@/components/sections/story-list";
import { Badge } from "@/components/ui/badge";
import { hasRichText, RichText } from "@/components/utility/rich-text";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { routing } from "@/i18n/routing";
import { getProgram, getPrograms, getSlugs } from "@/lib/content";
import { iconByName } from "@/lib/icons";
import { getProgramPhotos } from "@/lib/photos";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ctaBandPhotos, naturePhotos } from "@/lib/constants/nature-photos";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const slugs = await getSlugs("program");
  return routing.locales.flatMap((locale) =>
    slugs.map(({ slug }) => ({ locale, slug: slug ?? "" })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = toLocale(rawLocale);
  const program = await getProgram(locale, slug);
  if (!program?.title) return {};
  return pageMetadata({
    title: program.seo?.title ?? program.title,
    description: program.seo?.description ?? program.summary,
    path: `/our-work/${slug}`,
    locale,
  });
}

export default async function ProgramPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = toLocale(rawLocale);
  setRequestLocale(locale);
  const [t, program, all, programPhotos] = await Promise.all([
    getTranslations(),
    getProgram(locale, slug),
    getPrograms(locale),
    getProgramPhotos(),
  ]);
  const photo = programPhotos[slug];
  if (!program?.title) notFound();

  const siblings = publishablePrograms(all);
  const index = siblings.findIndex((item) => item.slug === slug);
  const previous = index > 0 ? siblings[index - 1] : undefined;
  const next = index >= 0 ? siblings[index + 1] : undefined;
  const stats = publishableStats(program.stats);
  const posts = publishablePosts(program.posts);
  const activities = (program.activities ?? []).filter(
    (activity) => activity.title,
  );
  const places = (program.places ?? []).filter((place) => place.name);
  const linkCard = t("News.linkCard");
  const crumbs = [
    { label: t("Header.nav.home"), href: "/" },
    { label: t("Header.nav.ourWork"), href: "/our-work" },
    { label: program.title },
  ];
  const categoryLabel = (category: string | null) =>
    t(
      `News.categories.${category === "story" || category === "campaign" || category === "press" ? category : "news"}`,
    );

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("Header.nav.home"), path: "/" },
          { name: t("Header.nav.ourWork"), path: "/our-work" },
          { name: program.title, path: `/our-work/${slug}` },
        ])}
      />
      <PageHero
        title={program.title}
        lede={program.summary ?? undefined}
        image={photo}
      >
        <Breadcrumbs onDark label={t("Common.breadcrumbs")} items={crumbs} />
      </PageHero>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-16">
          <div className="space-y-12">
            {hasRichText(program.problem) && (
              <div>
                <h2 className="mb-5 type-h2 text-forest-900">
                  {t("OurWork.problem")}
                </h2>
                <RichText
                  value={program.problem}
                  locale={locale}
                  linkCardLabel={linkCard}
                />
              </div>
            )}
            {(hasRichText(program.approach) || activities.length > 0) && (
              <div>
                <h2 className="mb-5 type-h2 text-forest-900">
                  {t("OurWork.approach")}
                </h2>
                <RichText
                  value={program.approach}
                  locale={locale}
                  linkCardLabel={linkCard}
                />
                {activities.length > 0 && (
                  <ul className="mt-8 space-y-6">
                    {activities.map((activity) => {
                      const Icon = iconByName(activity.icon);
                      return (
                        <li key={activity._key} className="flex gap-4">
                          <Icon
                            aria-hidden
                            strokeWidth={1.75}
                            className="mt-1 size-6 shrink-0 text-leaf-700"
                          />
                          <div>
                            <h3 className="type-h4 text-forest-900">
                              {activity.title}
                            </h3>
                            {activity.text && (
                              <p className="mt-1 max-w-[68ch] text-ink-600">
                                {activity.text}
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          <aside className="space-y-8">
            <LeafFrame animated>
              <CmsImage
                image={program.image}
                placeholderLabel={program.title}
                fallback={photo}
                sizes="(min-width: 1024px) 416px, 100vw"
              />
            </LeafFrame>
            {places.length > 0 && (
              <div>
                <h2 className="mb-3 type-h4 text-forest-900">
                  {t("OurWork.where")}
                </h2>
                <ul className="space-y-2">
                  {places.map((place) => (
                    <li
                      key={place._key}
                      className="flex items-center gap-2 text-ink-900"
                    >
                      <MapPin
                        aria-hidden
                        strokeWidth={1.75}
                        className="size-5 shrink-0 text-leaf-700"
                      />
                      {place.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(program.sdgs?.length ?? 0) > 0 && (
              <div>
                <h2 className="mb-3 type-h4 text-forest-900">
                  {t("OurWork.sdgs")}
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {program.sdgs?.map((number) => (
                    <li key={number}>
                      <Badge variant="water">
                        {t("OurWork.sdg", { number })}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </Section>

      {stats.length > 0 && (
        <Section tone="forest">
          <SectionHeading tone="forest" title={t("OurWork.stats")} />
          <ImpactCounters
            stats={stats}
            locale={locale}
            asOf={(date) => t("Common.asOf", { date })}
          />
        </Section>
      )}

      {posts.length > 0 && (
        <Section tone="sand-alt">
          <SectionHeading tone="sand-alt" title={t("OurWork.stories")} />
          <StoryList
            posts={posts}
            locale={locale}
            categoryLabel={categoryLabel}
          />
        </Section>
      )}

      {(previous || next) && (
        <Container className="py-10">
          <nav
            aria-label={t("OurWork.pagerLabel")}
            className="flex flex-col justify-between gap-4 sm:flex-row"
          >
            {previous ? (
              <Link
                href={`/our-work/${previous.slug}`}
                className="group inline-flex min-h-11 items-center gap-2 font-bold text-forest-900 hover:underline"
              >
                <ArrowLeft aria-hidden strokeWidth={1.75} className="size-5" />
                <span>
                  <span className="block type-small text-ink-600">
                    {t("OurWork.previous")}
                  </span>
                  {previous.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link
                href={`/our-work/${next.slug}`}
                className="group inline-flex min-h-11 items-center gap-2 font-bold text-forest-900 hover:underline sm:text-right"
              >
                <span>
                  <span className="block type-small text-ink-600">
                    {t("OurWork.next")}
                  </span>
                  {next.title}
                </span>
                <ArrowRight aria-hidden strokeWidth={1.75} className="size-5" />
              </Link>
            )}
          </nav>
        </Container>
      )}

      <CtaBand
        title={t("OurWork.volunteerTitle")}
        cta={t("OurWork.volunteerCta")}
        href="/get-involved/volunteer"
        image={naturePhotos[ctaBandPhotos.program]}
      />
    </>
  );
}
