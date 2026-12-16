import { Camera, Droplets, Mail, MapPin, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Link } from "@/i18n/navigation";
import { joinCleanupHref } from "@/lib/constants/navigation";
import { site } from "@/lib/constants/site";
import { Container } from "./container";
import { Logo } from "./logo";

const linkClasses =
  "inline-flex min-h-11 min-w-11 items-center text-sand-50 underline-offset-4 hover:text-lime-300 hover:underline";

type FooterSettings = {
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  registrationNumber?: string | null;
} | null;

export async function SiteFooter({ settings }: { settings: FooterSettings }) {
  const t = await getTranslations("Footer");
  const tNav = await getTranslations("Header.nav");

  const explore = [
    { label: tNav("about"), href: "/about" },
    { label: tNav("ourWork"), href: "/our-work" },
    { label: tNav("impact"), href: "/impact" },
    { label: tNav("news"), href: "/news" },
    { label: tNav("events"), href: "/events" },
  ];
  const involved = [
    { label: t("volunteer"), href: "/get-involved/volunteer" },
    { label: t("joinCleanup"), href: joinCleanupHref },
    { label: t("partner"), href: "/get-involved/partner" },
    { label: t("contactUs"), href: "/contact" },
  ];
  // Contact details come from the client; empty ones are hidden (SPEC §7.3).
  const contact = [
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
  ].filter((item) => !!item);

  return (
    <footer className="on-dark bg-forest-950 text-sand-50">
      <Container className="py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Logo onDark />
            <p className="mt-4 max-w-xs text-mist-300">{t("mission")}</p>
            <a
              href={site.blueCommunity.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-pill border border-sand-50/30 px-4 text-sm font-bold text-sand-50 hover:border-lime-300 hover:text-lime-300"
            >
              <Droplets aria-hidden strokeWidth={1.75} className="size-5" />
              {t("blueCommunity")}
            </a>
          </div>

          <nav aria-label={t("explore")}>
            <h2 className="mb-3 type-eyebrow text-lime-300">{t("explore")}</h2>
            <ul>
              {explore.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClasses}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t("getInvolved")}>
            <h2 className="mb-3 type-eyebrow text-lime-300">
              {t("getInvolved")}
            </h2>
            <ul>
              {involved.map((item) => (
                <li key={item.href + item.label}>
                  <Link href={item.href} className={linkClasses}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 md:col-span-1">
            <h2 className="mb-3 type-eyebrow text-lime-300">{t("contact")}</h2>
            <ul>
              {contact.map(({ icon: Icon, label, href }) => (
                <li key={label} className="flex min-h-11 items-center gap-2">
                  <Icon
                    aria-hidden
                    strokeWidth={1.75}
                    className="size-5 shrink-0 text-mist-300"
                  />
                  {href ? (
                    <a href={href} className={linkClasses}>
                      {label}
                    </a>
                  ) : (
                    <span>{label}</span>
                  )}
                </li>
              ))}
              <li>
                <a
                  href={site.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${linkClasses} gap-2`}
                >
                  <Camera
                    aria-hidden
                    strokeWidth={1.75}
                    className="size-5 text-mist-300"
                  />
                  <span>{site.instagramHandle}</span>
                  <span className="sr-only">
                    — {t("followInstagram", { handle: site.instagramHandle })}
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div
          id="newsletter"
          className="mt-12 flex scroll-mt-24 flex-col gap-6 border-t border-sand-50/15 pt-10 lg:flex-row lg:items-center lg:justify-between"
        >
          <div>
            <h2 className="type-h3 text-sand-50">{t("newsletterTitle")}</h2>
            <p className="mt-1 text-mist-300">{t("newsletterText")}</p>
          </div>
          <NewsletterForm />
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-sand-50/15 pt-6 type-small text-mist-300 md:flex-row md:items-center md:justify-between">
          <p>
            {t("rights", { year: new Date().getFullYear() })}
            {settings?.registrationNumber && (
              <>
                {" "}
                · {t("registration", { number: settings.registrationNumber })}
              </>
            )}
          </p>
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <Link href="/credits" className={linkClasses}>
                {t("credits")}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className={linkClasses}>
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link href="/safeguarding" className={linkClasses}>
                {t("safeguarding")}
              </Link>
            </li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}
