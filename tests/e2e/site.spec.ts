import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PUBLIC_ROUTES } from "../routes";

for (const route of PUBLIC_ROUTES) {
	test(`${route.path} loads with one main heading and no errors`, async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		page.on("console", (message) => {
			if (message.type() === "error") errors.push(message.text());
		});

		const response = await page.goto(route.path);

		expect(response?.status()).toBe(200);
		await expect(page.locator("h1")).toHaveCount(1);
		await expect(page).toHaveTitle(/Tri-Norse Outdoor Park/);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
		await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https?:/);
		await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
		expect(errors).toEqual([]);
	});

	test(`${route.path} has no serious accessibility problems`, async ({ page }) => {
		// The hero fades in. Checked mid-fade, its text fails contrast for no real reason.
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto(route.path);

		const { violations } = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
			.analyze();
		const serious = violations.filter(
			(violation) => violation.impact === "serious" || violation.impact === "critical",
		);

		expect(serious.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
	});
}

test("a visitor can reach the donate page from the header", async ({ page }) => {
	await page.goto("/");
	await page.getByRole("banner").getByRole("link", { name: "Donate" }).first().click();
	await expect(page).toHaveURL(/\/donate$/);
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Donate");
});

test("the news list opens a post", async ({ page }) => {
	await page.goto("/news");
	await page.getByRole("link", { name: /Welcome to our new website/ }).click();
	await expect(page).toHaveURL(/\/news\/welcome$/);
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome to our new website");
});

test("the events page lists past events, newest first, and opens one", async ({ page }) => {
	await page.goto("/events");
	const past = page.getByRole("region", { name: "Past events" });
	await expect(past.getByRole("heading", { level: 3 }).first()).toHaveText(
		"Colorama & Chili Cook-Off",
	);
	await past.getByRole("link", { name: /Honor Climb/ }).click();
	await expect(page).toHaveURL(/\/events\/honor-climb-2026$/);
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("9/11 Honor Climb");
});

test("a gallery photo opens large, and the arrow keys move through the album", async ({ page }) => {
	await page.goto("/gallery");
	const album = page.getByRole("region", { name: "Ski jumping" });
	await album.getByRole("link").first().click();
	const viewer = page.getByRole("dialog", { name: "Photo viewer" });
	await expect(viewer).toBeVisible();
	await expect(viewer).toContainText("The jumps in winter");
	await page.keyboard.press("ArrowRight");
	await expect(viewer).toContainText("Looking down the in-run in summer");
	await page.keyboard.press("Escape");
	await expect(viewer).toBeHidden();
	await expect(album.getByRole("link").nth(1)).toBeFocused();
});

test("an unknown address shows the not-found page", async ({ page }) => {
	const response = await page.goto("/no-such-page");
	expect(response?.status()).toBe(404);
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
});

test("search engines get a sitemap, and the admin stays out of it", async ({ request }) => {
	const robots = await (await request.get("/robots.txt")).text();
	expect(robots).toContain("Disallow: /_emdash/");
	expect(robots).toContain("Sitemap:");

	const sitemap = await (await request.get("/sitemap-pages.xml")).text();
	expect(sitemap).toContain("/donate");
	expect(sitemap).not.toContain("/home<");
	expect(await (await request.get("/sitemap-events.xml")).text()).toMatch(/\/events<\/loc>/);
	expect(await (await request.get("/sitemap-posts.xml")).text()).toMatch(/\/news<\/loc>/);

	// Share cards and image search load photos from under /_emdash/.
	expect(robots).toContain("Allow: /_emdash/api/media/file/");
});

test("AI assistants get a plain-text guide to the site", async ({ request }) => {
	const response = await request.get("/llms.txt");
	expect(response.headers()["content-type"]).toContain("text/plain");
	const text = await response.text();
	expect(text).toContain("# Tri-Norse Outdoor Park");
	expect(text).toContain("/events/colorama-2026)");
	expect(text).not.toContain("/home)");
});

test("an event tells search engines when and where it is", async ({ page }) => {
	await page.goto("/events/colorama-2026");
	const graphs = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(
		(json) => JSON.parse(json),
	);
	expect(graphs.find((graph) => graph["@type"] === "Event")).toMatchObject({
		name: "Colorama & Chili Cook-Off",
		startDate: "2026-10-17T11:00:00-05:00",
		endDate: "2026-10-17T15:00:00-05:00",
		location: { address: { postalCode: "54457" } },
	});
	expect(graphs.some((graph) => graph["@type"] === "BreadcrumbList")).toBe(true);
});

test("the editor's admin opens", async ({ page }) => {
	// The dev server builds the admin app on first request, which can take a while.
	test.slow();
	await page.goto("/_emdash/api/auth/dev-bypass?redirect=/_emdash/admin");
	await expect(page).toHaveURL(/\/_emdash\/admin/);
	await expect(page).not.toHaveURL(/setup|login/);
	await expect(
		page.getByRole("dialog", { name: /Welcome/ }).or(page.getByRole("navigation")).first(),
	).toBeVisible({ timeout: 60_000 });
});
