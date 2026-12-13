import {
  Camera,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { ConsentCheckbox } from "@/components/forms/consent-checkbox";
import { ContactForm } from "@/components/forms/contact-form";
import { Section } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { Button } from "@/components/ui/button";
import { toLocale } from "@/i18n/locale";
import { getSiteSettings } from "@/lib/content";
import { site } from "@/lib/constants/site";
import { contactSubjects } from "@/lib/validation/contact";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Pages.contact" });
  return pageMetadata({
    title: t("title"),
    description: t("lede"),
    path: "/contact",
    locale,
  });
}

export default async function ContactPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const [t, settings] = await Promise.all([
    getTranslations(),
    getSiteSettings(locale),
  ]);

  // Only details the client has supplied are shown (SPEC §8.8).
  const details = [
    settings?.email && {
      icon: Mail,
      label: settings.email,
      href: `mailto:${settings.email}`,
    },
    settings?.phone && {
      icon: Phone,
      label: settings.phone,
      href: `tel:${settings.phone.replace(/\s/g, "")}`,
    },
    settings?.address && { icon: MapPin, label: settings.address },
    settings?.officeHours && {
      icon: Clock,
      label: `${t("Contact.hours")}: ${settings.officeHours}`,
    },
    {
      icon: Camera,
      label: site.instagramHandle,
      href: site.instagramUrl,
      external: true,
    },
  ].filter((item) => !!item);

  const labels = {
    name: t("Contact.name"),
    email: t("Contact.email"),
    phone: t("Contact.phone"),
    phoneHint: t("Forms.phoneHint"),
    subject: t("Contact.subject"),
    choose: t("Contact.choose"),
    subjects: Object.fromEntries(
      contactSubjects.map((subject) => [
        subject,
        t(`Contact.subjects.${subject}`),
      ]),
    ) as Record<(typeof contactSubjects)[number], string>,
    message: t("Contact.message"),
    send: t("Contact.send"),
    required: t("Common.required"),
    soon: t("Contact.soon"),
  };

  return (
    <>
      <PageHero
        title={t("Pages.contact.title")}
        lede={t("Pages.contact.lede")}
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,22rem)] lg:gap-16">
          <div>
            <h2 className="mb-2 type-h2 text-forest-900">
              {t("Contact.formTitle")}
            </h2>
            <p className="mb-8 text-ink-600">{t("Contact.mediaNote")}</p>
            <Suspense>
              <ContactForm
                labels={labels}
                consent={<ConsentCheckbox id="contact-consent" />}
              />
            </Suspense>
          </div>
          <aside>
            <h2 className="mb-4 type-h3 text-forest-900">
              {t("Contact.detailsTitle")}
            </h2>
            <ul className="space-y-1">
              {details.map(({ icon: Icon, label, href, ...rest }) => (
                <li
                  key={label}
                  className="flex min-h-11 items-center gap-3 text-ink-900"
                >
                  <Icon
                    aria-hidden
                    strokeWidth={1.75}
                    className="size-5 shrink-0 text-leaf-700"
                  />
                  {href ? (
                    <a
                      href={href}
                      {...("external" in rest
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="inline-flex min-h-11 items-center font-bold text-leaf-700 underline underline-offset-4 hover:text-forest-900"
                    >
                      {label}
                    </a>
                  ) : (
                    <span>{label}</span>
                  )}
                </li>
              ))}
            </ul>
            {settings?.whatsappNumber && (
              <Button asChild variant="secondary" className="mt-6">
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-analytics="whatsapp_click"
                >
                  <MessageCircle aria-hidden strokeWidth={1.75} />
                  {t("Contact.whatsapp")}
                </a>
              </Button>
            )}
          </aside>
        </div>
      </Section>
    </>
  );
}
