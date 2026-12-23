import type { APIRoute } from "astro";
import { GET as emdashSitemap } from "emdash/internal/routes/sitemap-_collection_.xml";
import { fixSitemap } from "../utils/sitemap";

export const prerender = false;

/**
 * EmDash's sitemap for each kind of content, corrected for this site's routes:
 * see `fixSitemap()`. EmDash still builds /sitemap.xml, the index of these.
 */
export const GET: APIRoute = async (context) => {
	const response = await emdashSitemap(context);
	if (!response.ok) return response;
	const headers = new Headers(response.headers);
	headers.delete("content-length");
	return new Response(fixSitemap(await response.text(), context.params.collection ?? ""), {
		status: response.status,
		headers,
	});
};
