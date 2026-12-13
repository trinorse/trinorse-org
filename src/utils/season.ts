export const SEASONS = ["winter", "spring", "summer", "autumn"] as const;
export type Season = (typeof SEASONS)[number];

const isSeason = (value: unknown): value is Season =>
	typeof value === "string" && (SEASONS as readonly string[]).includes(value);

/** The park's clock. A season turns over at midnight in Wisconsin, not in London. */
export const SEASON_TIME_ZONE = "America/Chicago";

const monthFormat = new Intl.DateTimeFormat("en-US", {
	timeZone: SEASON_TIME_ZONE,
	month: "numeric",
});

/** The season for a date: Dec-Feb winter, Mar-May spring, Jun-Aug summer, Sep-Nov autumn. */
export function seasonForDate(date: Date): Season {
	const month = Number(monthFormat.format(date)); // 1 to 12
	if (month === 12 || month <= 2) return "winter";
	if (month <= 5) return "spring";
	if (month <= 8) return "summer";
	return "autumn";
}

interface SeasonChoices {
	/** The ?season= address, used to preview a season. */
	preview?: unknown;
	/** The "Force season" setting in the admin (Plugins > Seasons). */
	forced?: unknown;
	/** The SEASON var in wrangler.jsonc, kept as a fallback. */
	fallback?: unknown;
}

/**
 * The season the site wears. The first valid choice wins, in this order:
 * the ?season= preview, the admin "Force season" setting, the SEASON var in
 * wrangler.jsonc, then the calendar. Anything else, such as "auto", is ignored.
 */
export function resolveSeason(date: Date, { preview, forced, fallback }: SeasonChoices = {}): Season {
	for (const choice of [preview, forced, fallback]) {
		if (isSeason(choice)) return choice;
	}
	return seasonForDate(date);
}

export interface Crest {
	/** File name stem in /brand/seasons/, without size or extension. */
	file: string;
	alt: string;
}

/**
 * The crest each season shows. Winter uses the plain badge until Tri Norse
 * supplies a winter crest: swapping it in is a one-line change here (plus
 * adding the image files in public/brand/seasons/: avif and webp at 440 and
 * 880 wide, and a 440-wide png. All need a see-through ground, not white).
 */
export const CRESTS: Record<Season, Crest> = {
	winter: { file: "tri-norse-badge", alt: "Tri Norse Outdoor Park badge" },
	spring: {
		file: "tri-norse-crest-spring",
		alt: "Tri Norse crest for spring: shield with skier, trail, flowers and bike",
	},
	summer: {
		file: "tri-norse-crest-summer",
		alt: "Tri Norse crest for summer: shield with skier, lake, tent, campfire and dog",
	},
	autumn: {
		file: "tri-norse-crest-autumn",
		alt: "Tri Norse crest for autumn: shield with skier, falling leaves, boots and campfire",
	},
};
