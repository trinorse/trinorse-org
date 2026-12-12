import { defineConfig, devices } from "@playwright/test";
import base from "./playwright.config";

/**
 * Takes the pictures that go into pull requests. Run with `pnpm screenshots`;
 * files land in `.screenshots/`. Set SHOT_PATHS=/donate,/news to limit the run.
 */
export default defineConfig({
	...base,
	testDir: "tests/screenshots",
	retries: 0,
	reporter: "list",
	projects: [
		{
			name: "desktop",
			use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
		},
		{ name: "mobile", use: { ...devices["Pixel 7"] } },
	],
});
