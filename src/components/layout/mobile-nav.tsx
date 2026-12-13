"use client";

import { Camera, Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import {
  isActivePath,
  joinCleanupHref,
  flatNav,
} from "@/lib/constants/navigation";
import { site } from "@/lib/constants/site";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";

export function MobileNav({ onDark }: { onDark?: boolean }) {
  const t = useTranslations("Header");
  const tFooter = useTranslations("Footer");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = flatNav;

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      title={t("menuTitle")}
      description={t("menuDescription")}
      closeLabel={t("closeMenu")}
      trigger={
        <button
          type="button"
          aria-label={t("openMenu")}
          className={cn(
            "inline-flex size-11 cursor-pointer items-center justify-center rounded-pill",
            onDark
              ? "text-sand-50 hover:bg-sand-50/15"
              : "text-forest-900 hover:bg-leaf-100",
          )}
        >
          <Menu aria-hidden strokeWidth={1.75} className="size-6" />
        </button>
      }
    >
      <nav aria-label={t("mainNav")} className="mt-4">
        <ul>
          {links.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <li key={item.key} className="border-b border-sand-200">
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 items-center font-display text-xl font-bold text-forest-900",
                    active &&
                      "underline decoration-leaf-700 decoration-2 underline-offset-[6px]",
                  )}
                >
                  {t(`nav.${item.key}`)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <Button asChild size="lg" className="mt-8 w-full">
        <Link
          href={joinCleanupHref}
          onClick={close}
          data-analytics="cta_join_cleanup_click"
        >
          {t("cta")}
        </Link>
      </Button>
      <div className="mt-8 flex items-center justify-between">
        <LanguageSwitcher />
        <a
          href={site.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={tFooter("followInstagram", {
            handle: site.instagramHandle,
          })}
          className="inline-flex size-11 items-center justify-center rounded-pill text-forest-900 hover:bg-leaf-100"
        >
          <Camera aria-hidden strokeWidth={1.75} className="size-6" />
        </a>
      </div>
      {(site.email || site.phone) && (
        <p className="mt-4 type-small text-ink-600">
          {[site.email, site.phone].filter(Boolean).join(" · ")}
        </p>
      )}
    </Sheet>
  );
}
