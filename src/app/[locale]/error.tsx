"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Error");

  useEffect(() => {
    console.error(error.digest ?? error.message);
  }, [error]);

  return (
    <Container className="py-24 text-center md:py-32">
      <h1 className="type-h1 text-forest-900">{t("title")}</h1>
      <p className="mx-auto mt-4 max-w-[68ch] type-body-lg text-ink-600">
        {t("text")}
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button onClick={reset}>{t("retry")}</Button>
        <Button asChild variant="outline">
          <Link href="/contact">{t("contact")}</Link>
        </Button>
      </div>
    </Container>
  );
}
