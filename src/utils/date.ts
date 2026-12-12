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
