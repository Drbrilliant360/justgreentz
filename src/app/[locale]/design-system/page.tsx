import {
  BookOpen,
  Droplets,
  HandHeart,
  Handshake,
  Megaphone,
  Recycle,
  Sprout,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  ActionCard,
  EventCard,
  PartnerLogo,
  ProgramCard,
  StoryCard,
  TeamCard,
} from "@/components/cards/cards";
import { StatCounter } from "@/components/cards/stat-counter";
import { ConsentCheckbox } from "@/components/forms/consent-checkbox";
import {
  describedBy,
  FormField,
  FormStatus,
  Honeypot,
} from "@/components/forms/form-field";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Logo } from "@/components/layout/logo";
import { Pagination } from "@/components/layout/pagination";
import {
  Section,
  SectionHeading,
  type Tone,
} from "@/components/layout/section";
import { BeforeAfterSlider } from "@/components/media/before-after-slider";
import { LeafFrame } from "@/components/media/leaf-frame";
import { PlaceholderImage } from "@/components/media/placeholder-image";
import { Reveal } from "@/components/media/reveal";
import { WaveDivider } from "@/components/media/wave-divider";
import { PageHero } from "@/components/sections/hero";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckboxGroup, RadioGroup } from "@/components/ui/choice";
import { Input, PhoneInput, Select, Textarea } from "@/components/ui/input";
import { toLocale } from "@/i18n/locale";
import { regions } from "@/lib/constants/regions";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

/*
 * Internal reference page (SPEC §5.7): dev and preview only, noindex. Its labels are
 * developer documentation, so they are English-only and live here rather than in
 * messages/*.json. Sample content is either real draft copy from the messages files or
 * clearly marked "TBC:".
 */
const swatches = [
  ["forest-950", "bg-forest-950"],
  ["forest-900", "bg-forest-900"],
  ["leaf-700", "bg-leaf-700"],
  ["leaf-500", "bg-leaf-500"],
  ["leaf-100", "bg-leaf-100"],
  ["lime-300", "bg-lime-300"],
  ["water-800", "bg-water-800"],
  ["water-700", "bg-water-700"],
  ["water-100", "bg-water-100"],
  ["sand-50", "bg-sand-50"],
  ["sand-200", "bg-sand-200"],
  ["ink-900", "bg-ink-900"],
  ["ink-600", "bg-ink-600"],
  ["mist-300", "bg-mist-300"],
  ["sun-400", "bg-sun-400"],
  ["danger-700", "bg-danger-700"],
] as const;

const typeStyles = [
  "type-display",
  "type-h1",
  "type-h2",
  "type-h3",
  "type-h4",
  "type-body-lg",
  "type-body",
  "type-small",
  "type-eyebrow",
] as const;
const tones: Tone[] = ["sand", "sand-alt", "leaf", "forest", "water"];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-sand-200 py-10">
      <h3 className="mb-6 type-eyebrow text-ink-600">{title}</h3>
      {children}
    </div>
  );
}

export default async function DesignSystemPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (process.env.VERCEL_ENV === "production") notFound();
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations();
  const sampleDate = "2026-06-01T06:00:00Z";
  const required = t("Common.required");

  return (
    <>
      <AnnouncementBar
        text="TBC: Announcement bar text"
        href="/events"
        dismissLabel={t("Common.dismiss")}
      />
      <PageHero
        title="Design system"
        lede="Every component and state, for review at 360, 768, 1024 and 1440 px."
      >
        <Breadcrumbs
          onDark
          label={t("Common.breadcrumbs")}
          items={[
            { label: t("Header.nav.home"), href: "/" },
            { label: "Design system" },
          ]}
        />
      </PageHero>

      <Section className="py-12 md:py-16 lg:py-16">
        <h2 className="mb-8 type-h2 text-forest-900">Foundations</h2>

        <Block title="Logo (placeholder until JGTZ supplies one)">
          <div className="flex flex-wrap items-center gap-6">
            <Logo />
            <span className="on-dark rounded-md bg-forest-900 p-4">
              <Logo onDark />
            </span>
          </div>
        </Block>

        <Block title="Colour tokens">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {swatches.map(([name, className]) => (
              <li key={name}>
                <div
                  className={`h-16 rounded-sm border border-sand-200 ${className}`}
                />
                <p className="mt-1 type-small text-ink-600">{name}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Type scale">
          <div className="space-y-4 overflow-hidden text-forest-900">
            {typeStyles.map((style) => (
              <p key={style} className={style}>
                {style.replace("type-", "")} — {t("Home.Hero.eyebrow")}
              </p>
            ))}
          </div>
        </Block>

        <Block title="Radius, shadow, leaf corner">
          <div className="flex flex-wrap gap-6">
            {(
              [
                "rounded-sm",
                "rounded-md",
                "rounded-lg",
                "rounded-pill",
                "rounded-leaf",
              ] as const
            ).map((radius) => (
              <div
                key={radius}
                className={`flex h-24 w-36 items-center justify-center bg-white type-small text-ink-600 shadow-card ${radius}`}
              >
                {radius}
              </div>
            ))}
          </div>
        </Block>

        <h2 className="mt-8 mb-8 type-h2 text-forest-900">Primitives</h2>

        <Block title="Buttons — variants × sizes, disabled">
          <div className="space-y-4">
            {(["sm", "md", "lg"] as const).map((size) => (
              <div key={size} className="flex flex-wrap items-center gap-3">
                <Button size={size}>{t("Header.cta")}</Button>
                <Button size={size} variant="secondary">
                  {t("Home.BlueCommunity.cta")}
                </Button>
                <Button size={size} variant="outline">
                  {t("Home.Hero.secondaryCta")}
                </Button>
                <Button size={size} variant="ghost">
                  {t("Common.learnMore")}
                </Button>
                <span className="on-dark rounded-md bg-forest-900 p-2">
                  <Button size={size} variant="onDark">
                    {t("Header.cta")}
                  </Button>
                </span>
              </div>
            ))}
            <Button disabled>{t("Footer.subscribe")}</Button>
          </div>
        </Block>

        <Block title="Badges">
          <div className="flex flex-wrap items-center gap-3">
            <Badge>{t("Header.nav.news")}</Badge>
            <Badge variant="water">{t("Home.BlueCommunity.eyebrow")}</Badge>
            <Badge variant="sun">{formatDate(sampleDate, locale)}</Badge>
            <Badge variant="dark">{t("Media.before")}</Badge>
            <span className="on-dark rounded-md bg-forest-900 p-2">
              <Badge variant="outlineOnDark">{t("Home.Hero.badge")}</Badge>
            </span>
          </div>
        </Block>

        <Block title="Form controls — default, hint, error, disabled">
          <form className="grid max-w-3xl gap-6 md:grid-cols-2">
            <FormField
              id="ds-name"
              label="TBC: Full name"
              required
              requiredLabel={required}
            >
              <Input id="ds-name" name="name" autoComplete="name" required />
            </FormField>
            <FormField
              id="ds-phone"
              label="TBC: Phone"
              required
              requiredLabel={required}
              hint={t("Forms.phoneHint")}
            >
              <PhoneInput
                id="ds-phone"
                name="phone"
                required
                aria-describedby={describedBy("ds-phone", { hint: "x" })}
              />
            </FormField>
            <FormField
              id="ds-email"
              label={t("Footer.emailLabel")}
              requiredLabel={required}
              error="TBC: Error message example"
            >
              <Input
                id="ds-email"
                name="email"
                type="email"
                defaultValue="not-an-email"
                aria-invalid
                aria-describedby={describedBy("ds-email", { error: "x" })}
              />
            </FormField>
            <FormField
              id="ds-region"
              label="TBC: Region"
              required
              requiredLabel={required}
            >
              <Select id="ds-region" name="region" defaultValue="" required>
                <option value="" disabled>
                  —
                </option>
                {regions.map((region) => (
                  <option key={region}>{region}</option>
                ))}
              </Select>
            </FormField>
            <FormField
              id="ds-message"
              label="TBC: Message"
              requiredLabel={required}
              className="md:col-span-2"
            >
              <Textarea id="ds-message" name="message" />
            </FormField>
            <FormField
              id="ds-disabled"
              label="TBC: Disabled field"
              requiredLabel={required}
            >
              <Input id="ds-disabled" disabled defaultValue="—" />
            </FormField>
            <div className="md:col-span-2">
              <CheckboxGroup
                legend="TBC: Interests"
                name="ds-interests"
                required
                requiredLabel={required}
                columns={2}
                defaultValue={["land"]}
                options={[
                  { value: "land", label: t("Home.Mission.land.title") },
                  { value: "water", label: t("Home.Mission.water.title") },
                  { value: "climate", label: t("Home.Mission.climate.title") },
                ]}
              />
            </div>
            <div className="md:col-span-2">
              <RadioGroup
                legend="TBC: Age range"
                name="ds-age"
                requiredLabel={required}
                error="TBC: Group error example"
                options={[
                  { value: "under_18", label: "< 18" },
                  { value: "18_24", label: "18–24" },
                  { value: "25_34", label: "25–34" },
                  { value: "35_plus", label: "35+" },
                ]}
              />
            </div>
            <div className="md:col-span-2">
              <ConsentCheckbox id="ds-consent" />
              <Honeypot />
            </div>
          </form>
        </Block>

        <Block title="Form status panels">
          <div className="grid max-w-3xl gap-4 md:grid-cols-2">
            <FormStatus variant="success" title={t("Forms.successTitle")}>
              <p>TBC: What happens next.</p>
            </FormStatus>
            <FormStatus variant="error" title={t("Forms.errorTitle")} />
          </div>
        </Block>

        <Block title="Accordion">
          <div className="max-w-3xl">
            <Accordion
              items={[
                {
                  id: "a",
                  question: "TBC: Frequently asked question one?",
                  answer: <p>TBC: Answer one.</p>,
                },
                {
                  id: "b",
                  question: "TBC: Frequently asked question two?",
                  answer: <p>TBC: Answer two.</p>,
                },
              ]}
            />
          </div>
        </Block>

        <Block title="Pagination">
          <Pagination
            page={2}
            pageCount={4}
            hrefFor={(page) => `/design-system?page=${page}`}
            labels={{
              nav: t("Common.pagination"),
              previous: t("Common.previous"),
              next: t("Common.next"),
              page: (page) => t("Common.page", { page }),
            }}
          />
        </Block>

        <h2 className="mt-8 mb-8 type-h2 text-forest-900">Cards</h2>

        <Block title="ProgramCard">
          <div className="grid gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
            {(
              [
                ["plasticFree", Recycle],
                ["waterJustice", Droplets],
                ["climateEducation", BookOpen],
                ["communityOutreach", Megaphone],
                ["leadership", Sprout],
              ] as const
            ).map(([key, icon]) => (
              <Reveal key={key}>
                <ProgramCard
                  title={t(`Home.Programs.${key}.title`)}
                  summary={t(`Home.Programs.${key}.summary`)}
                  href="/our-work"
                  icon={icon}
                  cta={t("Common.learnMore")}
                  image={
                    <PlaceholderImage label={t(`Home.Programs.${key}.title`)} />
                  }
                />
              </Reveal>
            ))}
          </div>
        </Block>

        <Block title="StoryCard · EventCard · TeamCard · PartnerLogo">
          <div className="grid gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
            <StoryCard
              title="TBC: Sample story title"
              excerpt="TBC: One or two lines introducing the story."
              href="/news"
              category={t("Header.nav.news")}
              date={formatDate(sampleDate, locale)}
              dateTime={sampleDate}
              image={<PlaceholderImage label="Story cover" ratio="3/2" />}
            />
            <div className="grid content-start gap-6">
              <EventCard
                title="TBC: Sample cleanup"
                href="/events"
                type="TBC: Cleanup"
                day="01"
                month="Jun"
                dateTime={sampleDate}
                when={`${formatDate(sampleDate, locale)}, 09:00 EAT`}
                place="TBC: Place"
                seats={t("Events.seatsLeft", { count: 12 })}
              />
              <EventCard
                title="TBC: Sample full event"
                href="/events"
                type="TBC: Workshop"
                day="14"
                month="Jun"
                dateTime="2026-06-14T06:00:00Z"
                when="14 Jun 2026, 09:00 EAT"
                place="TBC: Place"
                seats={t("Events.seatsLeft", { count: 0 })}
              />
            </div>
            <div className="max-w-60">
              <TeamCard
                name="Maria Mukami"
                role="Founder & Executive Director"
                photo={
                  <PlaceholderImage label="Founder portrait" ratio="4/5" />
                }
              />
              <div className="mt-6">
                <PartnerLogo
                  name="Blue Community"
                  href="https://blue-community.net/justgreentz/"
                >
                  <span className="inline-flex items-center gap-2 font-bold text-water-800">
                    <Droplets aria-hidden strokeWidth={1.75} /> Blue Community
                  </span>
                </PartnerLogo>
              </div>
            </div>
          </div>
        </Block>

        <h2 className="mt-8 mb-8 type-h2 text-forest-900">Media</h2>

        <Block title="PlaceholderImage ratios · LeafFrame">
          <div className="grid grid-cols-2 items-start gap-6 md:grid-cols-4">
            <PlaceholderImage label="1/1" ratio="1/1" />
            <PlaceholderImage label="4/3" ratio="4/3" />
            <PlaceholderImage label="16/9" ratio="16/9" />
            <LeafFrame>
              <PlaceholderImage label="LeafFrame 4/5" ratio="4/5" />
            </LeafFrame>
          </div>
        </Block>

        <Block title="BeforeAfterSlider (keyboard: arrow keys)">
          <div className="max-w-xl">
            <BeforeAfterSlider
              labels={{
                slider: t("Media.beforeAfterLabel"),
                before: t("Media.before"),
                after: t("Media.after"),
              }}
              before={
                <PlaceholderImage
                  label={t("Media.before")}
                  ratio="fill"
                  tone="forest"
                />
              }
              after={<PlaceholderImage label={t("Media.after")} ratio="fill" />}
            />
          </div>
        </Block>
      </Section>

      {tones.map((tone) => (
        <Section key={tone} tone={tone} className="py-12 md:py-16 lg:py-16">
          <SectionHeading
            tone={tone}
            eyebrow={`Section tone · ${tone}`}
            title={t("Home.GetInvolved.title")}
            lede={t("Home.Mission.statement")}
            className="mb-0 md:mb-0"
          />
        </Section>
      ))}

      <Section
        tone="forest"
        aria-labelledby="ds-stats"
        className="py-12 md:py-16 lg:py-16"
      >
        <SectionHeading
          tone="forest"
          id="ds-stats"
          eyebrow="StatCounter"
          title="Sample numbers only — null values are hidden"
        />
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          <StatCounter
            locale={locale}
            value={1234}
            suffix="+"
            label="TBC: Sample stat"
            note={t("Common.asOf", { date: formatDate(sampleDate, locale) })}
          />
          <StatCounter locale={locale} value={56} label="TBC: Sample stat" />
          <StatCounter
            locale={locale}
            value={null}
            label="TBC: Hidden stat (null)"
          />
        </div>
      </Section>

      <Section tone="water" contained={false} className="pt-0 md:pt-0 lg:pt-0">
        <WaveDivider from="forest-900" />
        <div className="mx-auto max-w-[1200px] px-5 pt-12 md:px-8">
          <SectionHeading
            tone="water"
            eyebrow={t("Home.BlueCommunity.eyebrow")}
            title={t("Home.BlueCommunity.title")}
            lede={t("Home.BlueCommunity.text")}
          />
          <Button asChild variant="onDark">
            <a
              href="https://blue-community.net/justgreentz/"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("Home.BlueCommunity.cta")}
              <span className="sr-only"> ({t("Common.externalLink")})</span>
            </a>
          </Button>
        </div>
      </Section>

      <Section tone="leaf">
        <SectionHeading
          tone="leaf"
          eyebrow={t("Home.GetInvolved.eyebrow")}
          title={t("Home.GetInvolved.title")}
        />
        <div className="grid gap-6 md:gap-8 lg:grid-cols-3">
          <ActionCard
            icon={HandHeart}
            href="/get-involved/volunteer"
            title={t("Home.GetInvolved.volunteer.title")}
            text={t("Home.GetInvolved.volunteer.text")}
          />
          <ActionCard
            icon={Users}
            href="/events"
            title={t("Home.GetInvolved.cleanup.title")}
            text={t("Home.GetInvolved.cleanup.text")}
          />
          <ActionCard
            icon={Handshake}
            href="/get-involved/partner"
            title={t("Home.GetInvolved.partner.title")}
            text={t("Home.GetInvolved.partner.text")}
          />
        </div>
      </Section>
    </>
  );
}
