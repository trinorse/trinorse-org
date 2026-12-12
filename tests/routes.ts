/**
 * The public pages every check visits. Add a route here when you add a page to
 * the seed, and the end-to-end tests and PR screenshots pick it up.
 */
export const PUBLIC_ROUTES = [
	{ path: "/", name: "home" },
	{ path: "/about", name: "about" },
	{ path: "/get-involved", name: "get-involved" },
	{ path: "/donate", name: "donate" },
	{ path: "/contact", name: "contact" },
	{ path: "/news", name: "news" },
	{ path: "/news/welcome", name: "news-post" },
] as const;
