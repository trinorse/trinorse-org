import type { SettingField } from "emdash";

export const forceSeasonSetting: SettingField = {
	type: "select",
	label: "Force season",
	description:
		"Auto follows the calendar. Pick a season to hold it, e.g. winter after early snow.",
	default: "auto",
	options: [
		{ value: "auto", label: "Auto (follow the calendar)" },
		{ value: "winter", label: "Winter" },
		{ value: "spring", label: "Spring" },
		{ value: "summer", label: "Summer" },
		{ value: "autumn", label: "Autumn" },
	],
};
