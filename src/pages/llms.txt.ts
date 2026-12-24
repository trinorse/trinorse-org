import type { APIRoute } from "astro";
import { getContentSeo, getEmDashCollection, getSiteSettings } from "emdash";
import { formatDate, formatEventDate, isPastEvent } from "../utils/date";
import { siteOrigin } from "../utils/origin";
import { heroSeoDefaults } from "../utils/page";
import { resolveSiteIdentity } from "../utils/site";

export const prerender = false;

const oneLine = (text: string | null | undefined) => (text ?? "").replace(/\s+/g, " ").trim();

/**
 * A plain-text guide to the site for AI assistants (see llmstxt.org), built
 * from published content on each request, so it never goes stale.
 */
export const GET: APIRoute = async ({ url }) => {
	const origin = siteOrigin(url);
	const [settings, pages, events, posts] = await Promise.all([
		getSiteSettings(),
		getEmDashCollection("pages", { status: "published", limit: 100 }),
		getEmDashCollection("events", {
			status: "published",
			orderBy: { event_date: "desc" },
			limit: 100,
		}),
		getEmDashCollection("posts", {
			status: "published",
			orderBy: { published_at: "desc" },
			limit: 50,
		}),
	]);
	const error = pages.error ?? events.error ?? posts.error;
	if (error) throw error;

	const { siteTitle, siteTagline } = resolveSiteIdentity(settings);
	const link = (name: string, path: string, ...notes: (string | null | undefined)[]) => {
		const note = notes.map(oneLine).filter(Boolean).join(". ");
		return `- [${oneLine(name)}](${origin}${path})${note ? `: ${note}` : ""}`;
	};
	const section = (heading: string, lines: string[]) =>
		lines.length > 0 ? [`## ${heading}`, "", ...lines, ""] : [];

	const eventLine = (event: (typeof events.entries)[number]) =>
		link(
			event.data.title,
			`/events/${event.id}`,
			[formatEventDate(event.data.event_date), event.data.event_time].filter(Boolean).join(", "),
			event.data.place,
			event.data.summary,
		);
	const listed = <T extends Parameters<typeof getContentSeo>[0]>(entry: T) =>
		!getContentSeo(entry)?.noIndex;
	const openEvents = events.entries.filter(listed);

	const body = [
		`# ${siteTitle}`,
		"",
		...(siteTagline ? [`> ${siteTagline}`, ""] : []),
		...section(
			"Pages",
			pages.entries
				.filter(listed)
				.map((page) =>
					link(
						page.data.title,
						page.id === "home" ? "/" : `/${page.id}`,
						getContentSeo(page)?.description ||
							heroSeoDefaults(page.data.content, origin).defaultDescription,
					),
				)
				.concat(link("Gallery", "/gallery", "Photos of the park and its events")),
		),
		...section(
			"Upcoming events",
			openEvents
				.filter((event) => !isPastEvent(event.data.event_date))
				.reverse()
				.map(eventLine),
		),
		...section(
			"Past events",
			openEvents.filter((event) => isPastEvent(event.data.event_date)).map(eventLine),
		),
		...section(
			"News",
			posts.entries
				.filter(listed)
				.map((post) =>
					link(
						post.data.title,
						`/news/${post.id}`,
						post.data.publishedAt && formatDate(post.data.publishedAt),
						post.data.excerpt,
					),
				),
		),
	].join("\n");

	return new Response(body, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
