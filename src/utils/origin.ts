import { env } from "cloudflare:workers";

/**
 * The site's one public address, such as "https://www.trinorse.org".
 *
 * The same Worker answers on more than one hostname (www and beta). Canonical
 * links and share images must always name the main one, or search engines see
 * two copies of every page. Falls back to the request's own origin when
 * CANONICAL_ORIGIN is unset or malformed.
 *
 * This is our own setting, not EmDash's EMDASH_SITE_URL. That one also pins
 * passkey sign-in to a single hostname, which locks out passkeys made on the
 * other. See "Changing the address" in docs/deploy.md.
 */
export function siteOrigin(requestUrl: URL): string {
	const configured = (env as { CANONICAL_ORIGIN?: string }).CANONICAL_ORIGIN;
	if (!configured) return requestUrl.origin;
	try {
		return new URL(configured).origin;
	} catch {
		return requestUrl.origin;
	}
}
