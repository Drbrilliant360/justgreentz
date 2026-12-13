import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "sw"],
  defaultLocale: "en",
  // English at /about, Kiswahili at /sw/about (SPEC §6.2)
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];
