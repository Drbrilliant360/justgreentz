import { getPathname } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { getEvent } from "@/lib/content";
import { eventIcs } from "@/lib/events/calendar";
import { absoluteUrl } from "@/lib/seo/json-ld";

/** Calendar file for one event: GET /api/events/{slug}/ics?locale=sw (SPEC §11.3). */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const locale = toLocale(
    new URL(request.url).searchParams.get("locale") ?? "en",
  );
  const event = /^[a-z0-9-]{1,120}$/.test(slug)
    ? await getEvent(locale, slug)
    : null;
  if (!event?.title || !event.startDateTime) {
    return new Response("Not found", { status: 404 });
  }

  const ics = eventIcs({
    id: event._id,
    title: event.title,
    description: event.summary,
    location: [event.locationName, event.address].filter(Boolean).join(", "),
    startDateTime: event.startDateTime,
    endDateTime: event.endDateTime,
    url: absoluteUrl(getPathname({ href: `/events/${slug}`, locale })),
    lat: event.lat,
    lng: event.lng,
  });
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}.ics"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
