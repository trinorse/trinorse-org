/**
 * The public pages every check visits. Add a route here when you add a page to
 * the seed, and the end-to-end tests and PR screenshots pick it up.
 */
export const PUBLIC_ROUTES = [
	{ path: "/", name: "home" },
	{ path: "/about", name: "about" },
	{ path: "/ski-jumping", name: "ski-jumping" },
	{ path: "/trails", name: "trails" },
	{ path: "/lodge", name: "lodge" },
	{ path: "/membership", name: "membership" },
	{ path: "/get-involved", name: "get-involved" },
	{ path: "/donate", name: "donate" },
	{ path: "/contact", name: "contact" },
	{ path: "/events", name: "events" },
	{ path: "/events/colorama-2026", name: "event-colorama" },
	{ path: "/events/honor-climb-2026", name: "event-honor-climb" },
	{ path: "/gallery", name: "gallery" },
	{ path: "/news", name: "news" },
	{ path: "/news/welcome", name: "news-post" },
	{ path: "/news/new-merch", name: "news-merch" },
	{ path: "/news/a-look-back", name: "news-look-back" },
] as const;
