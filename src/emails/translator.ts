import { createTranslator } from "next-intl";
import en from "../../messages/en.json";
import sw from "../../messages/sw.json";

export type EmailLocale = "en" | "sw";

/** Translator usable outside a request, for emails (language = submission locale, SPEC §12). */
export function emailTranslator(locale: EmailLocale) {
  return createTranslator({ locale, messages: locale === "sw" ? sw : en });
}

export type EmailTranslator = ReturnType<typeof emailTranslator>;
