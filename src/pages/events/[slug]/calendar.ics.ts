import type { APIRoute } from "astro";
import { decodeSlug, getEmDashEntry } from "emdash";
import { parkDay } from "../../../utils/date";
import { buildIcs } from "../../../utils/ics";
import { siteOrigin } from "../../../utils/origin";

/** The file behind an event page's "Add to calendar" button. */
export const GET: APIRoute = async ({ params, url, cache }) => {
	const notFound = new Response("Not found", { status: 404 });
	const slug = decodeSlug(params.slug);
	if (!slug) return notFound;

	const { entry: event, error, cacheHint } = await getEmDashEntry("events", slug);
	if (error) throw error;
	if (cache?.enabled) cache.set(cacheHint);
	if (!event) return notFound;

	const body = buildIcs({
		uid: `${event.data.id}@trinorse.org`,
		stamp: new Date(event.data.updatedAt),
		day: parkDay(event.data.event_date),
		time: event.data.event_time,
		title: event.data.title,
		place: event.data.place,
		summary: event.data.summary,
		url: `${siteOrigin(url)}/events/${encodeURIComponent(event.id)}`,
	});

	return new Response(body, {
		headers: {
			"Content-Type": "text/calendar; charset=utf-8",
			"Content-Disposition": `attachment; filename="${encodeURIComponent(event.id)}.ics"`,
		},
	});
};
