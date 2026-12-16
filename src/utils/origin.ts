import { env } from "cloudflare:workers";

/**
 * The site's one public address, such as "https://www.trinorse.org".
 *
 * The same Worker answers on more than one hostname (www and beta). Canonical
 * links and share images must always name the main one, or search engines see
 * two copies of every page. Falls back to the request's own origin when
 * EMDASH_SITE_URL is unset or malformed.
 */
export function siteOrigin(requestUrl: URL): string {
	const configured = (env as { EMDASH_SITE_URL?: string }).EMDASH_SITE_URL;
	if (!configured) return requestUrl.origin;
	try {
		return new URL(configured).origin;
	} catch {
		return requestUrl.origin;
	}
}
