import { describe, expect, it } from "vitest";
import { formatDate, formatEventDate, isPastEvent } from "../../src/utils/date";
import { resolveSiteIdentity } from "../../src/utils/site";

describe("formatDate", () => {
	it("writes the date in full, whatever the server's time zone", () => {
		expect(formatDate(new Date("2026-03-04T23:30:00Z"))).toBe("March 4, 2026");
	});
});

describe("event dates", () => {
	const evening = "2026-10-18T01:00:00.000Z"; // 8 PM on October 17 at the park

	it("names the day at the park, not the day in UTC", () => {
		expect(formatEventDate(evening)).toBe("Saturday, October 17, 2026");
	});

	it("keeps an event upcoming until its day ends at the park", () => {
		expect(isPastEvent(evening, new Date("2026-10-18T04:59:00Z"))).toBe(false);
		expect(isPastEvent(evening, new Date("2026-10-18T05:01:00Z"))).toBe(true);
	});
});

describe("resolveSiteIdentity", () => {
	it("falls back to a name when the title is blank", () => {
		expect(resolveSiteIdentity({ title: "  " }).siteTitle).toBe("My Site");
	});

	it("keeps a cleared tagline cleared", () => {
		expect(resolveSiteIdentity({ title: "Trinorse", tagline: "" }).siteTagline).toBe("");
	});
});
