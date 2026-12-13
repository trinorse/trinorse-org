import { definePlugin } from "emdash";
import { forceSeasonSetting } from "./settings";

/**
 * Nothing runs here. The plugin exists to put a "Force season" setting under
 * Plugins in the admin. Base.astro reads it with getPluginSetting("seasons",
 * "forceSeason").
 */
export function createPlugin() {
	return definePlugin({
		id: "seasons",
		version: "1.0.0",
		admin: { settingsSchema: { forceSeason: forceSeasonSetting } },
	});
}

export default createPlugin;
