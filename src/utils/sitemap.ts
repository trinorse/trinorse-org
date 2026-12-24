/** List pages that have no entry of their own in the CMS, by the sitemap they belong in. */
const LIST_PAGES: Record<string, string> = { events: "/events", pages: "/gallery", posts: "/news" };

const HOME = /(<loc>https?:\/\/[^/<]+)\/home<\/loc>/;
const FIRST_ORIGIN = /<loc>(https?:\/\/[^/<]+)/;
const LASTMOD = /<lastmod>([^<]+)<\/lastmod>/g;

/**
 * EmDash lists the home page as /home, which redirects to /, and knows nothing
 * of the Events, Gallery and News lists. This gives the home page its real address and
 * adds each list page, dated by its newest entry.
 */
export function fixSitemap(xml: string, collection: string): string {
	const fixed = xml.replace(HOME, "$1/</loc>");
	const path = LIST_PAGES[collection];
	const origin = FIRST_ORIGIN.exec(fixed)?.[1];
	if (!path || !origin) return fixed;
	// ISO dates sort as text.
	const newest = [...fixed.matchAll(LASTMOD)].map((match) => match[1] ?? "").sort().at(-1);
	const lastmod = newest ? `\n    <lastmod>${newest}</lastmod>` : "";
	return fixed.replace(
		"  <url>",
		() => `  <url>\n    <loc>${origin}${path}</loc>${lastmod}\n  </url>\n  <url>`,
	);
}
