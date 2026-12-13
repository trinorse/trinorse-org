export const SEASONS = ["winter", "spring", "summer", "autumn"] as const;
export type Season = (typeof SEASONS)[number];

const isSeason = (value: unknown): value is Season =>
	typeof value === "string" && (SEASONS as readonly string[]).includes(value);

/** The season for a date in the northern half of the world: Dec-Feb is winter. */
export function seasonForDate(date: Date): Season {
	const month = date.getUTCMonth();
	if (month === 11 || month <= 1) return "winter";
	if (month <= 4) return "spring";
	if (month <= 7) return "summer";
	return "autumn";
}

/**
 * The season the site wears. The first valid choice wins, in this order:
 * `preview` (the ?season= address), `override` (the SEASON setting in
 * wrangler.jsonc), then the calendar. Anything else, such as "auto", is ignored.
 */
export function resolveSeason(date: Date, override?: unknown, preview?: unknown): Season {
	if (isSeason(preview)) return preview;
	if (isSeason(override)) return override;
	return seasonForDate(date);
}
