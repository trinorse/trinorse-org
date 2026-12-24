/**
 * Permanent (301) redirects from the old Squarespace site to the page that now
 * holds the same content. astro.config.mjs loads this list. Editors can add more
 * in the admin under Redirects; these are kept in code so a new database has them.
 *
 * Do not redirect an old address that has no match here to the home page: search
 * engines treat that as an error. Left as "not found" on purpose: /photo-gallery and /mini-mudder-gallery.
 */
const TRY_IT_DAY = "/ski-jumping#learn";

export const OLD_SITE_REDIRECTS: Record<string, string> = {
	"/join": "/membership",
	"/membership/membership": "/membership",
	"/vision": "/about",
	"/history": "/about",
	"/jumps": "/ski-jumping#hills",
	"/how-to-learn-to-ski-jump": "/ski-jumping#learn",
	"/s/Membership-Form-3.pdf": "/forms/tri-norse-membership-form.pdf",

	// Events that have their own page here.
	"/events/nordicday": "/events/nordic-day-2025",
	"/events/egghunt-pancakes": "/events/egg-hunt-2025",
	"/events/2024/10/19/colorama": "/events/colorama-2024",

	// Learn-to-jump days, and winter trail hours.
	"/events/2017/8/31/tri-it-day": TRY_IT_DAY,
	"/events/2017/8/31/tri-it-day-9297m": TRY_IT_DAY,
	"/events/2019/1/3/tri-it-day-2": TRY_IT_DAY,
	"/events/2024/2/17/try-it-day": TRY_IT_DAY,
	"/events/2019/12/2/public-snowshoe-skifat-tire-hours-for-decmeber-january-february": "/trails",

	// Every other dated event from the old site has no page of its own here:
	// tournaments, candlelight walks, earlier Mini Mudders, Coloramas and egg hunts.
	"/events/[year]/[month]/[day]/[slug]": "/events",
};
