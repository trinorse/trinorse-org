import { defineConfig, devices } from "@playwright/test";

const PORT = 4321;

export default defineConfig({
	testDir: "tests/e2e",
	globalSetup: "./tests/global-setup.ts",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
	use: {
		baseURL: `http://localhost:${PORT}`,
		trace: "retain-on-failure",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		// `--ignore-lock` keeps the server in the foreground. Without it, Astro
		// detaches when an AI agent runs it, and Playwright thinks it died.
		command: `pnpm exec astro dev --ignore-lock --port ${PORT}`,
		url: `http://localhost:${PORT}/_emdash/api/setup/status`,
		reuseExistingServer: !process.env.CI,
		timeout: 180_000,
	},
});
