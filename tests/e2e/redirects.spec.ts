import { expect, test } from "@playwright/test";

/** Addresses from the old Squarespace site that search engines still ask for. */
const OLD_ADDRESSES: Record<string, string> = {
	"/join": "/membership",
	"/membership/membership": "/membership",
	"/vision": "/about",
	"/history": "/about",
	"/history-copy": "/about",
	"/former-tri-norse-jumpers": "/ski-jumping",
	"/forms": "/membership",
	"/home-alt": "/",
	"/photo-gallery": "/gallery",
	"/mini-mudder-gallery": "/gallery",
	"/jumps": "/ski-jumping#hills",
	"/how-to-learn-to-ski-jump": "/ski-jumping#learn",
	"/s/Membership-Form-3.pdf": "/forms/tri-norse-membership-form.pdf",
	"/events/nordicday": "/events/nordic-day-2025",
	"/events/egghunt-pancakes": "/events/egg-hunt-2025",
	"/events/2017/8/31/tri-norse-fall-tournament": "/events",
	"/events/2017/8/31/tri-it-day": "/ski-jumping#learn",
	"/events/2017/8/31/tri-it-day-9297m": "/ski-jumping#learn",
	"/events/2017/10/30/next-meeting": "/events",
	"/events/2017/12/27/tri-it-day-free-ski-jumping-lessons": "/ski-jumping#learn",
	"/events/2018/1/13/tri-norse-winter-ski-jumping-and-nordic-combined-tournament": "/events",
	"/events/2018/6/16/mini-mudder-coming-june-2018": "/events",
	"/events/2018/6/16/mini-mudder-coming-june-2018-247hd": "/events",
	"/events/2018/7/10/tri-norse-87th-annual-winter-ski-jumping-nordic-combined-tournament-and-badger-state-games-lg936":
		"/events",
	"/events/2019/1/3/tri-it-day-2": "/ski-jumping#learn",
	"/events/2019/2/2/visit-rometri-norse-candle-light-ski-hike-and-snow-shoe": "/events",
	"/events/2019/12/2/public-snowshoe-skifat-tire-hours-for-decmeber-january-february": "/trails",
	"/events/2020/1/8/badger-state-games-jumping-2020": "/events",
	"/events/2021/2/13/2021-winter-tournament": "/events",
	"/events/2022/2/5/tri-norse-ski-club-annual-winter-tournament": "/events",
	"/events/2022/6/18/2022-mini-mudder-1": "/events",
	"/events/2023/2/11/vist-rome-candlelight-trail-walk": "/events",
	"/events/2023/2/11/annual-winter-tournament": "/events",
	"/events/2023/4/1/pancakes-and-easter-egg-hunt": "/events",
	"/events/2023/6/17/mini-mudder-2023": "/events",
	"/events/2023/10/14/2023-tri-norse-colorama": "/events",
	"/events/2024/2/17/try-it-day": "/ski-jumping#learn",
	"/events/2024/2/24/tri-norse-annual-winter-tournament": "/events",
	"/events/2024/10/19/colorama": "/events/colorama-2024",
};

test("old addresses move for good to a page that exists", async ({ page, request }) => {
	for (const [from, to] of Object.entries(OLD_ADDRESSES)) {
		const response = await request.get(from, { maxRedirects: 0 });
		expect(response.status(), from).toBe(301);
		expect(response.headers().location, from).toBe(to);
	}
	for (const target of new Set(Object.values(OLD_ADDRESSES))) {
		const [path = "", anchor] = target.split("#");
		expect((await request.get(path)).status(), target).toBe(200);
		if (!anchor) continue;
		await page.goto(path);
		await expect(page.locator(`#${anchor}`), target).toHaveCount(1);
	}
});

test("only the not-found page tells search engines to stay away", async ({ request }) => {
	const listed: string[] = [];
	for (const name of ["pages", "posts", "events"]) {
		const xml = await (await request.get(`/sitemap-${name}.xml`)).text();
		listed.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1] ?? "").pathname));
	}
	expect(listed.length).toBeGreaterThan(10);
	for (const path of listed) {
		const response = await request.get(path);
		expect(response.headers()["x-robots-tag"] ?? "", path).not.toContain("noindex");
		expect(await response.text(), path).not.toMatch(/<meta[^>]+robots[^>]+noindex/i);
	}
	expect(await (await request.get("/no-such-page")).text()).toMatch(/<meta[^>]+robots[^>]+noindex/i);
});
