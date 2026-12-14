import { CalendarPlus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { googleCalendarUrl, type CalendarEvent } from "@/lib/events/calendar";

const linkClasses =
  "inline-flex min-h-11 items-center gap-2 rounded-pill border border-ink-600 px-4 text-sm font-bold text-forest-900 transition-[color,background-color,translate,box-shadow] duration-200 ease-brand hover:shadow-card motion-safe:hover:-translate-y-0.5 active:translate-y-0 hover:bg-leaf-100";

/** "Add to calendar": the .ics file (Apple, Outlook, phones) and Google Calendar. */
export async function CalendarButtons({
  event,
  slug,
  locale,
}: {
  event: CalendarEvent;
  slug: string;
  locale: string;
}) {
  const t = await getTranslations("Events.detail");
  return (
    <div>
      <h3 className="mb-3 type-eyebrow text-ink-600">{t("addToCalendar")}</h3>
      <ul className="flex flex-wrap gap-2">
        <li>
          {/* A file download from an API route, so a plain link rather than <Link>. */}
          <a
            href={`/api/events/${slug}/ics?locale=${locale}`}
            className={linkClasses}
          >
            <CalendarPlus aria-hidden strokeWidth={1.75} className="size-5" />
            {t("ics")}
          </a>
        </li>
        <li>
          <a
            href={googleCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClasses}
          >
            <CalendarPlus aria-hidden strokeWidth={1.75} className="size-5" />
            {t("google")}
          </a>
        </li>
      </ul>
    </div>
  );
}
