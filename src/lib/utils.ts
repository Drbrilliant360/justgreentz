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

/** Day and short month for date badges, e.g. { day: "6", month: "Mar" } — in East Africa Time. */
export function formatDayMonth(date: Date | string, locale: string) {
  const d = new Date(date);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(intlLocale(locale), {
      ...options,
      timeZone: TIME_ZONE,
    }).format(d);
  return { day: part({ day: "numeric" }), month: part({ month: "short" }) };
}

/**
 * e.g. "6 Mar 2027, 09:00–12:00 EAT" when an event starts and ends on the same day in
 * East Africa Time; otherwise both full date-times.
 */
export function formatDateTimeRange(
  start: Date | string,
  end: Date | string | null | undefined,
  locale: string,
) {
  if (!end) return formatDateTime(start, locale);
  if (formatDate(start, locale) !== formatDate(end, locale)) {
    return `${formatDateTime(start, locale)} – ${formatDateTime(end, locale)}`;
  }
  const time = (date: Date | string) =>
    new Intl.DateTimeFormat(intlLocale(locale), {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: TIME_ZONE,
    }).format(new Date(date));
  return `${formatDate(start, locale)}, ${time(start)}–${time(end)} EAT`;
}
