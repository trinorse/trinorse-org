import type { FullConfig } from "@playwright/test";

/**
 * A fresh local database has no content until setup runs. EmDash's dev-only
 * bypass finishes setup and applies `seed/seed.json`, so tests always see the
 * seeded site. It does nothing harmful when setup is already done.
 */
export default async function globalSetup(config: FullConfig) {
	const baseURL = config.projects[0]?.use.baseURL ?? "http://localhost:4321";
	const status = (await fetch(`${baseURL}/_emdash/api/setup/status`).then((res) => res.json())) as {
		data?: { needsSetup?: boolean };
	};
	if (!status.data?.needsSetup) return;

	const res = await fetch(`${baseURL}/_emdash/api/setup/dev-bypass`, { method: "POST" });
	if (!res.ok) throw new Error(`Could not seed the local site: ${res.status} ${await res.text()}`);
}
