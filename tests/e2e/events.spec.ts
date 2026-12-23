/**
 * Every seeded event is in the past, so these make their own far-future ones in
 * the local database, one for each page layout, and remove them afterwards.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

const LAYOUTS = ["Side flyer", "Big date panel", "Day schedule"] as const;
const HEADERS = { "X-EmDash-Request": "1" };

async function signIn(request: APIRequestContext) {
	const response = await request.get("/_emdash/api/auth/dev-bypass?redirect=/");
	expect(response.ok()).toBe(true);
}

async function seriousViolations(page: Page) {
	const { violations } = await new AxeBuilder({ page })
		.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
		.analyze();
	return violations
		.filter((violation) => violation.impact === "serious" || violation.impact === "critical")
		.map((violation) => `${violation.id}: ${violation.help}`);
}

for (const layout of LAYOUTS) {
	test(`an upcoming event in the "${layout}" layout`, async ({ page, request }) => {
		test.slow();
		await signIn(request);
		// A flyer to show: the one on the seeded Colorama.
		const seeded = await request.get("/_emdash/api/content/events/colorama-2026");
		const { photo, schedule, content } = (await seeded.json()).data.item.data;
		const slug = `test-${layout.toLowerCase().replaceAll(" ", "-")}-${Date.now()}`;
		const created = await request.post("/_emdash/api/content/events", {
			headers: HEADERS,
			data: {
				slug,
				data: {
					title: "Test event",
					event_date: "2099-07-18T17:00:00.000Z",
					event_time: "11 AM–3 PM",
					place: "1001 County Road O, Nekoosa, WI 54457",
					layout,
					photo,
					schedule,
					content,
				},
			},
		});
		expect(created.status()).toBe(201);
		const { id } = (await created.json()).data.item;

		try {
			const published = await request.post(`/_emdash/api/content/events/${id}/publish`, {
				headers: HEADERS,
			});
			expect(published.ok()).toBe(true);

			await page.emulateMedia({ reducedMotion: "reduce" });
			for (const width of [1280, 390]) {
				await page.setViewportSize({ width, height: 900 });
				await page.goto(`/events/${slug}`);
				const main = page.getByRole("main");
				await expect(main.getByRole("heading", { level: 1 })).toHaveText("Test event");
				await expect(main.getByRole("link", { name: "Get directions" })).toHaveAttribute(
					"href",
					/google\.com\/maps\/dir\/\?api=1&destination=1001%20County/,
				);
				await expect(main.getByRole("link", { name: "Add to calendar" })).toBeVisible();
				await expect(main.getByRole("link", { name: "Follow on Facebook" })).toBeVisible();
				await expect(main.getByRole("img", { name: /Flyer/ })).toBeVisible();
				await expect(main.getByRole("heading", { name: "The day" })).toHaveCount(
					layout === "Day schedule" ? 1 : 0,
				);
				const overflow = await page.evaluate(
					() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
				);
				expect(overflow).toBe(0);
				expect(await seriousViolations(page)).toEqual([]);
			}

			const calendar = await request.get(`/events/${slug}/calendar.ics`);
			expect(calendar.status()).toBe(200);
			expect(calendar.headers()["content-type"]).toContain("text/calendar");
			const ics = await calendar.text();
			expect(ics).toContain("DTSTART:20990718T160000Z\r\n");
			expect(ics).toContain("DTEND:20990718T200000Z\r\n");
		} finally {
			await request.delete(`/_emdash/api/content/events/${id}`, { headers: HEADERS });
			await request.delete(`/_emdash/api/content/events/${id}/permanent`, { headers: HEADERS });
		}
	});
}

test("a past event says so, and offers no calendar button", async ({ page }) => {
	await page.goto("/events/colorama-2026");
	const main = page.getByRole("main");
	await expect(main.getByText("This event has passed.")).toBeVisible();
	await expect(main.getByRole("link", { name: "See upcoming events" })).toHaveAttribute(
		"href",
		"/events",
	);
	await expect(main.getByRole("link", { name: "Add to calendar" })).toHaveCount(0);
	await expect(main.getByRole("link", { name: "Get directions" })).toHaveCount(0);
	await expect(main.getByRole("link", { name: "Follow on Facebook" })).toHaveCount(0);
});

test("there is no calendar file for an event that doesn't exist", async ({ request }) => {
	const response = await request.get("/events/no-such-event/calendar.ics");
	expect(response.status()).toBe(404);
});
