import { mkdirSync } from "node:fs";
import { test } from "@playwright/test";
import { PUBLIC_ROUTES } from "../routes";

const OUT = ".screenshots";
const only = process.env.SHOT_PATHS?.split(",").map((path) => path.trim());
const routes = only ? PUBLIC_ROUTES.filter((route) => only.includes(route.path)) : PUBLIC_ROUTES;

test.use({ reducedMotion: "reduce", colorScheme: "light" });

for (const route of routes) {
	test(`screenshot ${route.path}`, async ({ page }, testInfo) => {
		mkdirSync(OUT, { recursive: true });
		await page.goto(route.path, { waitUntil: "networkidle" });
		await page.evaluate(() => document.fonts.ready);
		await page.screenshot({
			path: `${OUT}/${route.name}-${testInfo.project.name}.png`,
			fullPage: true,
		});
	});
}
