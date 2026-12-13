import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const TIME_ZONE = "Africa/Dar_es_Salaam";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const intlLocale = (locale: string) => (locale === "sw" ? "sw-TZ" : "en-GB");

/** e.g. "13 Dec 2026" — always in East Africa Time. */
export function formatDate(date: Date | string, locale: string) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(date));
}

/** e.g. "May 2025" — for milestones. */
export function formatMonthYear(date: Date | string, locale: string) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(date));
}

/** e.g. "13 Dec 2026, 09:00 EAT" — always in East Africa Time. */
export function formatDateTime(date: Date | string, locale: string) {
  const d = new Date(date);
  const time = new Intl.DateTimeFormat(intlLocale(locale), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIME_ZONE,
  }).format(d);
  return `${formatDate(d, locale)}, ${time} EAT`;
}

export function formatNumber(value: number, locale: string) {
  return new Intl.NumberFormat(intlLocale(locale)).format(value);
}
