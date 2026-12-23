import type { APIRoute } from "astro";
import { GET as emdashRobots } from "emdash/internal/routes/robots.txt";

export const prerender = false;

const ADMIN_RULE = "Disallow: /_emdash/\n";

/**
 * EmDash's robots.txt, with one change. Photos live under /_emdash/, which
 * EmDash closes to crawlers along with the admin, so share cards and image
 * search could not load them. The longer Allow rule wins over the Disallow.
 */
export const GET: APIRoute = async (context) => {
	const response = await emdashRobots(context);
	const text = await response.text();
	const headers = new Headers(response.headers);
	headers.delete("content-length");
	return new Response(
		text.replace(ADMIN_RULE, `${ADMIN_RULE}Allow: /_emdash/api/media/file/\n`),
		{ status: response.status, headers },
	);
};
