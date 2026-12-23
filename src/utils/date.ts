const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
	year: "numeric",
	month: "long",
	day: "numeric",
	timeZone: "UTC",
});

/** A post date as readers see it, such as "March 4, 2026". */
export function formatDate(date: Date): string {
	return DATE_FORMAT.format(date);
}

export const PARK_TIME_ZONE = "America/Chicago";
const EVENT_DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
	weekday: "long",
	year: "numeric",
	month: "long",
	day: "numeric",
	timeZone: PARK_TIME_ZONE,
});
// en-CA writes dates as 2026-10-17, which sort and compare as text.
const PARK_DAY_FORMAT = new Intl.DateTimeFormat("en-CA", {
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	timeZone: PARK_TIME_ZONE,
});

/** An event's day at the park, such as "Saturday, October 17, 2026". */
export function formatEventDate(date: string): string {
	return EVENT_DATE_FORMAT.format(new Date(date));
}

/** The calendar day at the park, such as "2026-10-17". */
export function parkDay(date: string | Date): string {
	return PARK_DAY_FORMAT.format(new Date(date));
}

/** True once an event's day is over at the park. On the day itself it is still upcoming. */
export function isPastEvent(date: string, now = new Date()): boolean {
	return parkDay(date) < parkDay(now);
}
