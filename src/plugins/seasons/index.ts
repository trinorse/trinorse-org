import type { PluginDescriptor } from "emdash";

/**
 * Local plugin: adds a "Force season" setting under Plugins in the admin.
 * `Base.astro` reads it on every request, so a change needs no deploy.
 */
export function seasonsPlugin(): PluginDescriptor {
	return {
		id: "seasons",
		displayName: "Seasons",
		description: "Choose which season the site wears.",
		version: "1.0.0",
		format: "native",
		entrypoint: new URL("./plugin.ts", import.meta.url).pathname,
	};
}
