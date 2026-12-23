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
