/** Main navigation (SPEC §6.1). `key` maps to `Header.nav.*` messages. */
export const mainNav = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "ourWork", href: "/our-work" },
  { key: "impact", href: "/impact" },
  { key: "getInvolved", href: "/get-involved" },
  {
    key: "newsEvents",
    children: [
      { key: "news", href: "/news" },
      { key: "events", href: "/events" },
    ],
  },
  { key: "contact", href: "/contact" },
] as const;

/** Until events come from the CMS (Phase 5) the CTA points at the events list. */
export const joinCleanupHref = "/events";

export function isActivePath(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

type NavLink = {
  key:
    | "home"
    | "about"
    | "ourWork"
    | "impact"
    | "getInvolved"
    | "news"
    | "events"
    | "contact";
  href: string;
};

/** Flat list for the mobile menu, where the News & Events dropdown is expanded. */
export const flatNav: NavLink[] = mainNav.flatMap((item): NavLink[] =>
  "children" in item ? [...item.children] : [item],
);
