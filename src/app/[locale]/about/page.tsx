import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TeamCard } from "@/components/cards/cards";
import { Section, SectionHeading } from "@/components/layout/section";
import { CmsImage } from "@/components/media/cms-image";
import { LeafFrame } from "@/components/media/leaf-frame";
import { Reveal } from "@/components/media/reveal";
import { BlueCommunityBand } from "@/components/sections/blue-community-band";
import { PageHero } from "@/components/sections/hero";
import {
  CtaBand,
  FaqSection,
  Timeline,
} from "@/components/sections/page-sections";
import { hasRichText, RichText } from "@/components/utility/rich-text";
import { toLocale } from "@/i18n/locale";
import { getAboutPage, getSiteSettings } from "@/lib/content";
import { site } from "@/lib/constants/site";
import { pageHeroPhotos, personPhoto, photos } from "@/lib/constants/photos";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  blueCommunityPhoto,
  ctaBandPhotos,
  naturePhotos,
} from "@/lib/constants/nature-photos";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const [t, data] = await Promise.all([
    getTranslations({ locale, namespace: "Pages.about" }),
    getAboutPage(locale),
  ]);
  const seo = data?.about?.seo;
  return pageMetadata({
    title: seo?.title ?? t("title"),
    description: seo?.description ?? t("lede"),
    path: "/about",
    locale,
  });
}

export default async function AboutPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const [t, data, settings] = await Promise.all([
    getTranslations(),
    getAboutPage(locale),
    getSiteSettings(locale),
  ]);

  const about = data?.about;
  const founder = data?.founder;
  const team = data?.team ?? [];
  const values = (settings?.values ?? []).filter((value) => value.title);
  const objectives = (settings?.objectives ?? []).filter(
    (objective) => objective.title,
  );
  const statements = [
    { title: t("About.mission"), text: settings?.mission },
    { title: t("About.vision"), text: settings?.vision },
  ].filter((item) => item.text);
  const groups = (["leadership", "team", "advisors", "ambassadors"] as const)
    .map((group) => ({
      group,
      members: team.filter((member) => member.group === group),
    }))
    .filter(({ members }) => members.length > 0);
  const details = [
    { label: t("About.founded"), value: t("About.foundedValue") },
    { label: t("About.registration"), value: settings?.registrationNumber },
    { label: t("About.location"), value: settings?.address },
  ].filter((item) => item.value);
  const linkCard = t("News.linkCard");

  return (
    <>
      <PageHero
        image={photos[pageHeroPhotos.about]}
        title={about?.hero?.title ?? t("Pages.about.title")}
        lede={about?.hero?.lede ?? t("Pages.about.lede")}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,22rem)] lg:gap-16">
          <div>
            <SectionHeading title={t("About.story")} className="mb-6 md:mb-8" />
            <RichText
              value={about?.story}
              locale={locale}
              linkCardLabel={linkCard}
            />
          </div>
          <div>
            <h2 className="mb-6 type-h3 text-forest-900">
              {t("About.milestones")}
            </h2>
            <Timeline milestones={about?.milestones ?? []} locale={locale} />
          </div>
        </div>
      </Section>

      {(statements.length > 0 || values.length > 0) && (
        <Section tone="sand-alt">
          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {statements.map((item) => (
              <div key={item.title}>
                <h2 className="type-h3 text-forest-900">{item.title}</h2>
                <p className="mt-3 text-ink-900">{item.text}</p>
              </div>
            ))}
            {values.length > 0 && (
              <div>
                <h2 className="type-h3 text-forest-900">{t("About.values")}</h2>
                <ul className="mt-3 space-y-3">
                  {values.map((value) => (
                    <li key={value._key}>
                      <span className="font-bold text-forest-900">
                        {value.title}
                      </span>
                      {value.text && (
                        <span className="text-ink-600"> — {value.text}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Section>
      )}

      {objectives.length > 0 && (
        <Section>
          <SectionHeading title={t("About.objectives")} />
          <ol className="grid gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
            {objectives.map((objective, index) => (
              <li key={objective._key}>
                <Reveal
                  index={index % 3}
                  className="flex h-full gap-4 rounded-leaf bg-white p-5 shadow-card md:block md:p-8"
                >
                  <span
                    aria-hidden
                    className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-leaf-100 font-display text-lg font-extrabold text-forest-900 md:size-12 md:text-xl"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="type-h4 text-forest-900 md:mt-4">
                      {objective.title}
                    </h3>
                    {objective.text && (
                      <p className="mt-2 text-ink-600">{objective.text}</p>
                    )}
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {hasRichText(about?.founderMessage) && founder?.name && (
        <Section>
          <div className="grid items-start gap-8 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-14">
            <LeafFrame animated className="max-md:max-w-56">
              <CmsImage
                image={founder.photo}
                fallback={personPhoto(founder.name)}
                placeholderLabel={founder.name}
                ratio="4/5"
                sizes="(min-width: 768px) 288px, 224px"
              />
            </LeafFrame>
            <div>
              <SectionHeading
                title={t("About.founderMessage")}
                className="mb-6 md:mb-8"
              />
              <RichText
                value={about?.founderMessage}
                locale={locale}
                linkCardLabel={linkCard}
              />
              <p className="mt-6 type-h4 text-forest-900">{founder.name}</p>
              {founder.role && (
                <p className="type-small text-ink-600">{founder.role}</p>
              )}
            </div>
          </div>
        </Section>
      )}

      {groups.length > 0 && (
        <Section tone="sand-alt">
          <SectionHeading tone="sand-alt" title={t("About.team")} />
          {groups.map(({ group, members }) => (
            <div key={group} className="mt-10 first:mt-0">
              <h3 className="mb-6 type-eyebrow text-ink-600">
                {t(`About.groups.${group}`)}
              </h3>
              <ul className="grid grid-cols-2 gap-6 md:grid-cols-3 md:gap-8 lg:grid-cols-4">
                {members.map((member) => (
                  <li key={member._id}>
                    <TeamCard
                      name={member.name ?? ""}
                      role={member.role ?? ""}
                      photo={
                        <CmsImage
                          image={member.photo}
                          fallback={personPhoto(member.name)}
                          placeholderLabel={member.name ?? ""}
                          ratio="1/1"
                          sizes="(min-width: 1024px) 280px, 50vw"
                        />
                      }
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      )}

      <BlueCommunityBand
        from={groups.length > 0 ? "sand-200" : "sand-50"}
        eyebrow={t("Home.BlueCommunity.eyebrow")}
        title={t("Home.BlueCommunity.title")}
        text={t("Home.BlueCommunity.text")}
        cta={t("Home.BlueCommunity.cta")}
        href={site.blueCommunity.profileUrl}
        externalLabel={t("Common.externalLink")}
        image={naturePhotos[blueCommunityPhoto]}
      />

      <Section className="py-12 md:py-16 lg:py-20">
        <h2 className="mb-6 type-h3 text-forest-900">{t("About.details")}</h2>
        <dl className="grid gap-6 sm:grid-cols-3">
          {details.map((item) => (
            <div key={item.label}>
              <dt className="type-eyebrow text-ink-600">{item.label}</dt>
              <dd className="mt-1 type-body-lg text-ink-900">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <FaqSection
        faqs={data?.faqs ?? []}
        title={t("About.faq")}
        locale={locale}
        linkCardLabel={linkCard}
        tone="sand-alt"
      />
      <CtaBand
        title={t("About.ctaTitle")}
        text={t("About.ctaText")}
        cta={t("About.ctaButton")}
        href="/get-involved"
        image={naturePhotos[ctaBandPhotos.about]}
      />
    </>
  );
}
