import { getTranslations } from "next-intl/server";
import { EventCard } from "@/components/cards/cards";
import { Reveal } from "@/components/media/reveal";
import { eventTypeKey, isPastEvent, seatsLeft } from "@/lib/events/status";
import { formatDateTime, formatDayMonth } from "@/lib/utils";

export type EventListItem = {
  _id: string;
  slug: string | null;
  title: string | null;
  type: string | null;
  startDateTime: string;
  endDateTime?: string | null;
  locationName: string | null;
  region: string | null;
  capacity: number | null;
};

/** Grid of event cards with live seats left for upcoming events (SPEC §8.6). */
export async function EventList({
  events,
  seatsTaken,
  locale,
}: {
  events: readonly EventListItem[];
  seatsTaken: ReadonlyMap<string, number>;
  locale: string;
}) {
  const t = await getTranslations("Events");
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {events.map((event, index) => {
        const { day, month } = formatDayMonth(event.startDateTime, locale);
        const left = isPastEvent(event)
          ? null
          : seatsLeft(event.capacity, seatsTaken.get(event._id) ?? 0);
        return (
          <li key={event._id} className="grid">
            <Reveal index={index % 2} className="grid">
              <EventCard
                title={event.title ?? ""}
                href={`/events/${event.slug}`}
                type={t(`types.${eventTypeKey(event.type)}`)}
                day={day}
                month={month}
                dateTime={event.startDateTime}
                when={formatDateTime(event.startDateTime, locale)}
                place={[event.locationName, event.region]
                  .filter(Boolean)
                  .join(" · ")}
                seats={
                  left === null ? undefined : t("seatsLeft", { count: left })
                }
              />
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
