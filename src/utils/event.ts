/** Small pure helpers for the event page layouts. */

export type EventLayout = "Side flyer" | "Big date panel" | "Day schedule";

/**
 * The layout an editor picked. Events saved before the field existed, or with a
 * value we don't know, get the side flyer.
 */
export function eventLayout(value: unknown): EventLayout {
	return value === "Big date panel" || value === "Day schedule" ? value : "Side flyer";
}

export interface ScheduleRow {
	time: string;
	title: string;
	details: string[];
}

/** The schedule rows worth showing: each needs a title; details split into lines. */
export function scheduleRows(value: unknown): ScheduleRow[] {
	if (!Array.isArray(value)) return [];
	const text = (input: unknown) => (typeof input === "string" ? input.trim() : "");
	return value
		.map((row: Record<string, unknown> | null) => ({
			time: text(row?.time),
			title: text(row?.title),
			details: text(row?.details)
				.split("\n")
				.map((line) => line.trim())
				.filter(Boolean),
		}))
		.filter((row) => row.title);
}

/** "1001 County Road O, Nekoosa, WI" as its first part and the rest. */
export function splitPlace(place: string): [string, string] {
	const comma = place.indexOf(",");
	if (comma === -1) return [place.trim(), ""];
	return [place.slice(0, comma).trim(), place.slice(comma + 1).trim()];
}

export function directionsUrl(place: string): string {
	return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
}
