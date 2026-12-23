/**
 * Builds the calendar file behind "Add to calendar" (iCalendar, RFC 5545).
 * An event's date field only reliably holds the day, and its time is free text,
 * so a time is used only when that text is unambiguous. Never guess one.
 */

const PARK_TIME_ZONE = "America/Chicago";

interface ClockTime {
	hour: number;
	minute: number;
}

export interface EventTimes {
	start: ClockTime;
	end?: ClockTime;
}

const RANGE =
	/^(\d{1,2})(?::([0-5]\d))?\s*(AM|PM)?\s*[-–]\s*(\d{1,2})(?::([0-5]\d))?\s*(AM|PM)$/i;
const SINGLE = /^(\d{1,2})(?::([0-5]\d))?\s*(AM|PM)$/i;

function clock(hour: string, minute: string | undefined, half: string): ClockTime | null {
	const value = Number(hour);
	if (value < 1 || value > 12) return null;
	return {
		hour: (value % 12) + (half.toUpperCase() === "PM" ? 12 : 0),
		minute: Number(minute ?? 0),
	};
}

/**
 * Reads "11 AM–3 PM", "5:30–7 PM" or "10 AM". A start with no AM or PM takes
 * the end's. Anything else, or an end that isn't after its start, is null.
 */
export function parseEventTime(text: string | null | undefined): EventTimes | null {
	const value = (text ?? "").trim();

	const single = SINGLE.exec(value);
	if (single) {
		const start = clock(single[1]!, single[2], single[3]!);
		return start && { start };
	}

	const range = RANGE.exec(value);
	if (!range) return null;
	const start = clock(range[1]!, range[2], range[3] ?? range[6]!);
	const end = clock(range[4]!, range[5], range[6]!);
	if (!start || !end) return null;
	const minutes = (time: ClockTime) => time.hour * 60 + time.minute;
	return minutes(end) > minutes(start) ? { start, end } : null;
}

const PARK_CLOCK = new Intl.DateTimeFormat("en-US", {
	timeZone: PARK_TIME_ZONE,
	hourCycle: "h23",
	year: "numeric",
	month: "numeric",
	day: "numeric",
	hour: "numeric",
	minute: "numeric",
});

/** How far the park's clock is ahead of UTC at this instant, in milliseconds. */
function parkOffset(instant: number): number {
	const parts = Object.fromEntries(
		PARK_CLOCK.formatToParts(instant).map((part) => [part.type, Number(part.value)]),
	);
	return Date.UTC(parts.year!, parts.month! - 1, parts.day, parts.hour, parts.minute) - instant;
}

/** A wall-clock time at the park on a day such as "2026-10-17", as an instant. */
export function parkTimeToUtc(day: string, { hour, minute }: ClockTime): Date {
	const [year, month, date] = day.split("-").map(Number) as [number, number, number];
	const wall = Date.UTC(year, month - 1, date, hour, minute);
	// Look the offset up twice: the first guess can fall across a clock change.
	const guess = wall - parkOffset(wall);
	return new Date(wall - parkOffset(guess));
}

const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");

export function escapeText(value: string): string {
	return value
		.replace(/\\/g, "\\\\")
		.replace(/;/g, "\\;")
		.replace(/,/g, "\\,")
		.replace(/\r\n|\r|\n/g, "\\n");
}

/** Folds a line so no physical line is longer than 75 bytes. */
export function foldLine(line: string): string {
	const encoder = new TextEncoder();
	let folded = "";
	let size = 0;
	for (const character of line) {
		const bytes = encoder.encode(character).length;
		if (size + bytes > 75) {
			folded += "\r\n ";
			size = 1;
		}
		folded += character;
		size += bytes;
	}
	return folded;
}

export interface CalendarEvent {
	uid: string;
	stamp: Date;
	/** The day at the park, such as "2026-10-17". */
	day: string;
	time?: string | null;
	title: string;
	place?: string | null;
	summary?: string | null;
	url: string;
}

export function buildIcs(event: CalendarEvent): string {
	const times = parseEventTime(event.time);
	const time = event.time?.trim();
	const description = [event.summary?.trim(), !times && time ? `Time: ${time}` : ""]
		.filter(Boolean)
		.join("\n");

	let when: string[];
	if (times) {
		when = [`DTSTART:${stamp(parkTimeToUtc(event.day, times.start))}`];
		if (times.end) when.push(`DTEND:${stamp(parkTimeToUtc(event.day, times.end))}`);
	} else {
		const next = new Date(`${event.day}T00:00:00Z`);
		next.setUTCDate(next.getUTCDate() + 1);
		when = [
			`DTSTART;VALUE=DATE:${event.day.replaceAll("-", "")}`,
			`DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replaceAll("-", "")}`,
		];
	}

	const place = event.place?.trim();
	const lines = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Tri-Norse Outdoor Park//Events//EN",
		"BEGIN:VEVENT",
		`UID:${event.uid}`,
		`DTSTAMP:${stamp(event.stamp)}`,
		...when,
		`SUMMARY:${escapeText(event.title)}`,
		...(place ? [`LOCATION:${escapeText(place)}`] : []),
		...(description ? [`DESCRIPTION:${escapeText(description)}`] : []),
		`URL:${event.url}`,
		"END:VEVENT",
		"END:VCALENDAR",
	];
	return `${lines.map(foldLine).join("\r\n")}\r\n`;
}
