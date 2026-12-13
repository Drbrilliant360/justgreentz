import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("NotFound");
  const links = [
    { href: "/", label: t("home") },
    { href: "/events", label: t("events") },
    { href: "/contact", label: t("contact") },
  ];

  return (
    <Container className="py-24 text-center md:py-32">
      <svg viewBox="0 0 160 96" aria-hidden className="mx-auto h-24 w-40">
        <path
          d="M0 72c20-12 40-12 60 0s40 12 60 0 30-9 40-4v28H0Z"
          className="fill-water-100"
        />
        <path
          d="M80 12c-18 6-28 20-28 34 0 12 10 22 28 26 18-4 28-14 28-26 0-14-10-28-28-34Z"
          className="fill-leaf-100"
        />
        <path
          d="M80 20v50M80 44l-12-10M80 56l-14-10M80 44l12-10M80 56l14-10"
          strokeWidth="2"
          strokeLinecap="round"
          className="fill-none stroke-leaf-700"
        />
      </svg>
      <h1 className="mt-8 type-h1 text-forest-900">{t("title")}</h1>
      <p className="mx-auto mt-4 max-w-[68ch] type-body-lg text-ink-600">
        {t("text")}
      </p>
      <ul className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {links.map((link, index) => (
          <li key={link.href}>
            <Button asChild variant={index === 0 ? "primary" : "outline"}>
              <Link href={link.href}>{link.label}</Link>
            </Button>
          </li>
        ))}
      </ul>
    </Container>
  );
}
