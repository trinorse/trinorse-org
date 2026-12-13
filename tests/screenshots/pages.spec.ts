import { mkdirSync } from "node:fs";
import { test } from "@playwright/test";
import { PUBLIC_ROUTES } from "../routes";

const OUT = ".screenshots";
// SHOT_PATHS may carry a query string, e.g. "/?season=autumn,/news?season=winter".
const only = process.env.SHOT_PATHS?.split(",").map((path) => path.trim());
const shots = only
	? only.flatMap((entry) => {
			const [path = "", query = ""] = entry.split("?");
			const route = PUBLIC_ROUTES.find((candidate) => candidate.path === path);
			if (!route) return [];
			const suffix = [...new URLSearchParams(query).values()].join("-");
			return [{ url: entry, name: suffix ? `${route.name}-${suffix}` : route.name }];
		})
	: PUBLIC_ROUTES.map((route) => ({ url: route.path, name: route.name }));

// SHOT_SCHEME=dark takes dark-mode pictures; SHOT_WIDTH=360 sets a phone width.
const dark = process.env.SHOT_SCHEME === "dark";
const width = Number(process.env.SHOT_WIDTH) || 0;
test.use({
	reducedMotion: process.env.SHOT_MOTION === "on" ? "no-preference" : "reduce",
	colorScheme: dark ? "dark" : "light",
	...(width ? { viewport: { width, height: 800 } } : {}),
});

for (const shot of shots) {
	test(`screenshot ${shot.url}`, async ({ page }, testInfo) => {
		mkdirSync(OUT, { recursive: true });
		await page.goto(shot.url, { waitUntil: "networkidle" });
		await page.evaluate(() => document.fonts.ready);
		await page.screenshot({
			path: `${OUT}/${shot.name}${dark ? "-dark" : ""}${width ? `-w${width}` : ""}-${testInfo.project.name}.png`,
			fullPage: true,
		});
	});
}
