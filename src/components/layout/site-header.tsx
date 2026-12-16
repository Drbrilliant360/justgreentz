"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { NavigationMenu } from "radix-ui";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import {
  isActivePath,
  joinCleanupHref,
  mainNav,
} from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

function subscribeToScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}
const useScrolled = () =>
  useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 24,
    () => false,
  );

export function SiteHeader() {
  const t = useTranslations("Header");
  const pathname = usePathname();
  const scrolled = useScrolled();
  const isHome = pathname === "/";
  // Over the home hero the header starts transparent with light text (SPEC §7.2).
  const onDark = isHome && !scrolled;

  const linkClasses = cn(
    "inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-bold whitespace-nowrap underline-offset-[6px] hover:underline hover:decoration-2 data-active:underline data-active:decoration-2",
    onDark ? "text-sand-50" : "text-ink-900 decoration-leaf-700",
  );

  return (
    <header
      className={cn(
        "top-0 z-40 w-full transition-[background-color,box-shadow] duration-250 ease-brand",
        isHome ? "fixed" : "sticky",
        onDark ? "on-dark bg-transparent" : "bg-sand-50 shadow-card",
      )}
    >
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-4 px-5 md:px-8">
        <Link
          href="/"
          aria-label={t("homeLink")}
          className="inline-flex min-h-11 items-center rounded-sm"
        >
          <Logo onDark={onDark} />
        </Link>

        <NavigationMenu.Root
          aria-label={t("mainNav")}
          className="relative hidden xl:block"
          delayDuration={100}
        >
          <NavigationMenu.List className="flex items-center">
            {mainNav.map((item) =>
              "children" in item ? (
                <NavigationMenu.Item key={item.key} className="relative">
                  <NavigationMenu.Trigger
                    className={cn(linkClasses, "group cursor-pointer gap-1")}
                    data-active={
                      item.children.some((c) => isActivePath(pathname, c.href))
                        ? ""
                        : undefined
                    }
                  >
                    {t(`nav.${item.key}`)}
                    <ChevronDown
                      aria-hidden
                      strokeWidth={1.75}
                      className="size-4 transition-transform duration-250 ease-brand group-data-[state=open]:rotate-180"
                    />
                  </NavigationMenu.Trigger>
                  <NavigationMenu.Content className="absolute top-full left-0 mt-2 min-w-48 rounded-md bg-sand-50 p-2 shadow-card">
                    <ul>
                      {item.children.map((child) => (
                        <li key={child.key}>
                          <NavigationMenu.Link
                            asChild
                            active={isActivePath(pathname, child.href)}
                          >
                            <Link
                              href={child.href}
                              className="flex min-h-11 items-center rounded-sm px-3 font-bold text-ink-900 hover:bg-leaf-100 data-active:underline data-active:decoration-leaf-700 data-active:decoration-2 data-active:underline-offset-[6px]"
                            >
                              {t(`nav.${child.key}`)}
                            </Link>
                          </NavigationMenu.Link>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenu.Content>
                </NavigationMenu.Item>
              ) : (
                <NavigationMenu.Item key={item.key}>
                  <NavigationMenu.Link
                    asChild
                    active={isActivePath(pathname, item.href)}
                  >
                    <Link href={item.href} className={linkClasses}>
                      {t(`nav.${item.key}`)}
                    </Link>
                  </NavigationMenu.Link>
                </NavigationMenu.Item>
              ),
            )}
          </NavigationMenu.List>
        </NavigationMenu.Root>

        <div className="flex items-center gap-2">
          <LanguageSwitcher onDark={onDark} className="hidden xl:block" />
          <Button
            asChild
            size="sm"
            variant={onDark ? "onDark" : "primary"}
            className="hidden xl:inline-flex"
          >
            <Link
              href={joinCleanupHref}
              data-analytics="cta_join_cleanup_click"
            >
              {t("cta")}
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            variant={onDark ? "onDark" : "primary"}
            className="xl:hidden"
          >
            <Link
              href={joinCleanupHref}
              aria-label={t("cta")}
              data-analytics="cta_join_cleanup_click"
            >
              {t("ctaShort")}
            </Link>
          </Button>
          <div className="xl:hidden">
            <MobileNav onDark={onDark} />
          </div>
        </div>
      </div>
    </header>
  );
}
