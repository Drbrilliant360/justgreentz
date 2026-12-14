import { HandHeart, Handshake, Users } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ActionCard, PartnerLogo } from "@/components/cards/cards";
import { Section, SectionHeading } from "@/components/layout/section";
import { CmsImage } from "@/components/media/cms-image";
import { Reveal } from "@/components/media/reveal";
import { InstagramGrid } from "@/components/media/instagram-grid";
import { NextEventCard } from "@/components/sections/next-event-card";
import { BlueCommunityBand } from "@/components/sections/blue-community-band";
import { FounderQuote } from "@/components/sections/founder-quote";
import { Hero } from "@/components/sections/hero";
import {
  ImpactCounters,
  publishableStats,
} from "@/components/sections/impact-counters";
import { MissionStrip } from "@/components/sections/mission-strip";
import { ArrowLink } from "@/components/sections/page-sections";
import {
  ProgramsGrid,
  publishablePrograms,
} from "@/components/sections/programs-grid";
import { publishablePosts, StoryList } from "@/components/sections/story-list";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { getHomePage } from "@/lib/content";
import { getInstagramMedia } from "@/lib/instagram/fetch-media";
import { joinCleanupHref } from "@/lib/constants/navigation";
import { galleryPhotos, partnerLogos } from "@/lib/constants/photos";
import { site } from "@/lib/constants/site";
import { getPhotos, getProgramPhotos } from "@/lib/photos";
import { urlFor } from "@/lib/sanity/image";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  blueCommunityPhoto,
  naturePhotos,
} from "@/lib/constants/nature-photos";

type Props = { params: Promise<{ locale: string }> };

// The next-event card depends on the clock and on seats left, so refresh regularly
// (registrations also refresh this page at once).
export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const data = await getHomePage(locale);
  const seo = data?.home?.seo;
  return {
    ...pageMetadata({ description: seo?.description, path: "/", locale }),
    ...(seo?.title ? { title: { absolute: seo.title } } : {}),
  };
}

export default async function HomePage({ params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const [t, data, instagram, photo, programPhotos] = await Promise.all([
    getTranslations(),
    getHomePage(locale),
    getInstagramMedia(),
    getPhotos(),
    getProgramPhotos(),
  ]);

  const home = data?.home;
  const hero = home?.hero;
  const programs = publishablePrograms(data?.programs);
  const stats = publishableStats(data?.stats);
  const posts = publishablePosts(data?.posts);
  const partners = (data?.partners ?? []).filter((partner) => partner.name);
  const gallery = (data?.gallery ?? []).filter((item) => item.image?.asset);
  const quote = home?.founderQuote;
  const band = home?.blueCommunityBand;
  const cards = home?.getInvolved ?? [];
  const categoryLabel = (category: string | null) =>
    t(
      `News.categories.${category === "story" || category === "campaign" || category === "press" ? category : "news"}`,
    );

  const involved = [
    { icon: HandHeart, href: "/get-involved/volunteer", fallback: "volunteer" },
    { icon: Users, href: joinCleanupHref, fallback: "cleanup" },
    { icon: Handshake, href: "/get-involved/partner", fallback: "partner" },
  ] as const;

  return (
    <>
      {/* S1 — the CMS wins; the translated draft copy is the safety net. */}
      <Hero
        eyebrow={hero?.eyebrow ?? t("Home.Hero.eyebrow")}
        title={hero?.title ?? t("Home.Hero.title")}
        lede={hero?.lede ?? t("Home.Hero.lede")}
        badge={t("Home.Hero.badge")}
        media={
          <CmsImage
            image={hero?.image}
            placeholderLabel={t("Home.Hero.imageLabel")}
            fallback={photo("cleanupCrew")}
            sizes="100vw"
            priority
            fill
            className="justify-start pt-28"
          />
        }
        actions={
          <>
            <Button asChild size="lg" variant="onDark">
              <Link
                href={joinCleanupHref}
                data-analytics="cta_join_cleanup_click"
              >
                {hero?.primaryCta?.label ?? t("Home.Hero.primaryCta")}
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-sand-50 text-sand-50 hover:bg-sand-50 hover:text-forest-900"
            >
              <Link href={hero?.secondaryCta?.href ?? "/our-work"}>
                {hero?.secondaryCta?.label ?? t("Home.Hero.secondaryCta")}
              </Link>
            </Button>
          </>
        }
      />

      <MissionStrip
        statement={home?.missionStatement ?? null}
        pillars={home?.pillars ?? []}
      />

      {programs.length > 0 && (
        <Section tone="sand-alt">
          <SectionHeading
            tone="sand-alt"
            eyebrow={home?.programsHeading ?? t("Home.Programs.eyebrow")}
            title={t("Home.Programs.title")}
          />
          <ProgramsGrid
            programs={programs}
            cta={t("Common.learnMore")}
            fallbacks={programPhotos}
            scrollOnMobile
          />
        </Section>
      )}

      {stats.length > 0 && (
        <Section tone="forest">
          <SectionHeading
            tone="forest"
            eyebrow={t("Home.Impact.eyebrow")}
            title={t("Home.Impact.title")}
          />
          <ImpactCounters
            stats={stats}
            locale={locale}
            asOf={(date) => t("Common.asOf", { date })}
          />
          <ArrowLink href="/impact" onDark>
            {t("Home.Impact.link")}
          </ArrowLink>
        </Section>
      )}

      <BlueCommunityBand
        from={
          stats.length > 0
            ? "forest-900"
            : programs.length > 0
              ? "sand-200"
              : "sand-50"
        }
        eyebrow={t("Home.BlueCommunity.eyebrow")}
        title={band?.title ?? t("Home.BlueCommunity.title")}
        text={band?.text ?? t("Home.BlueCommunity.text")}
        cta={t("Home.BlueCommunity.cta")}
        href={site.blueCommunity.profileUrl}
        externalLabel={t("Common.externalLink")}
        image={naturePhotos[blueCommunityPhoto]}
      />

      {quote?.quote && quote.person?.name && (
        <FounderQuote
          eyebrow={t("Home.Founder.eyebrow")}
          quote={quote.quote}
          name={quote.person.name}
          role={quote.person.role}
          photo={quote.person.photo}
        />
      )}

      <NextEventCard locale={locale} />

      {posts.length > 0 && (
        <Section>
          <SectionHeading
            eyebrow={t("Home.Stories.eyebrow")}
            title={t("Home.Stories.title")}
          />
          <StoryList
            posts={posts}
            locale={locale}
            categoryLabel={categoryLabel}
            scrollOnMobile
          />
          <ArrowLink href="/news">{t("Home.Stories.all")}</ArrowLink>
        </Section>
      )}

      {/* S9 — live Instagram posts first, then the CMS gallery, then JGTZ's own
          photos, so the section is never empty (SPEC §13). */}
      <Section tone="sand-alt">
        <SectionHeading
          tone="sand-alt"
          eyebrow={t("Home.Gallery.eyebrow")}
          title={t("Home.Gallery.title")}
        />
        {instagram.length > 0 ? (
          <InstagramGrid
            posts={instagram}
            fallbackAlt={t("Home.Gallery.postAlt", {
              handle: site.instagramHandle,
            })}
            videoLabel={t("Home.Gallery.video")}
            externalLabel={t("Common.externalLink")}
          />
        ) : (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {gallery.length > 0
              ? gallery.map((item) => (
                  <li key={item._id}>
                    <CmsImage
                      image={item.image}
                      placeholderLabel={item.caption ?? ""}
                      ratio="1/1"
                      sizes="(min-width: 768px) 33vw, 50vw"
                      className="rounded-md"
                    />
                  </li>
                ))
              : galleryPhotos.map((key) => (
                  <li key={key}>
                    <CmsImage
                      image={null}
                      placeholderLabel=""
                      fallback={photo(key)}
                      ratio="1/1"
                      sizes="(min-width: 768px) 33vw, 50vw"
                      className="rounded-md"
                    />
                  </li>
                ))}
          </ul>
        )}
        <Button asChild variant="outline" className="mt-8">
          <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer">
            {t("Home.Gallery.follow", { handle: site.instagramHandle })}
            <span className="sr-only"> ({t("Common.externalLink")})</span>
          </a>
        </Button>
      </Section>

      {partners.length > 0 && (
        <Section className="py-12 md:py-16 lg:py-16">
          <h2 className="mb-6 type-eyebrow text-ink-600">
            {t("Home.Partners.title")}
          </h2>
          <ul className="flex flex-wrap items-center gap-x-10 gap-y-6">
            {partners.map((partner) => (
              <li key={partner._id}>
                <PartnerLogo
                  name={partner.name ?? ""}
                  href={partner.url ?? undefined}
                >
                  {partner.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- small SVG/PNG logos; intrinsic size unknown
                    <img
                      src={urlFor(partner.logo).height(96).url()}
                      alt={partner.name ?? ""}
                      loading="lazy"
                      className="h-12 w-auto"
                    />
                  ) : partnerLogos[partner.name ?? ""] ? (
                    // eslint-disable-next-line @next/next/no-img-element -- small logo; next/image would not shrink it further
                    <img
                      {...partnerLogos[partner.name ?? ""]}
                      alt={partner.name ?? ""}
                      loading="lazy"
                      className="h-12 w-auto mix-blend-multiply"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="font-display text-lg font-bold text-forest-900"
                    >
                      {partner.name}
                    </span>
                  )}
                </PartnerLogo>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section tone="leaf">
        <SectionHeading
          tone="leaf"
          eyebrow={t("Home.GetInvolved.eyebrow")}
          title={t("Home.GetInvolved.title")}
        />
        <ul className="grid gap-6 md:gap-8 lg:grid-cols-3">
          {involved.map((item, index) => (
            <li key={item.href}>
              <Reveal index={index} className="h-full">
                <ActionCard
                  icon={item.icon}
                  href={item.href}
                  title={
                    cards[index]?.title ??
                    t(`Home.GetInvolved.${item.fallback}.title`)
                  }
                  text={
                    cards[index]?.text ??
                    t(`Home.GetInvolved.${item.fallback}.text`)
                  }
                />
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
