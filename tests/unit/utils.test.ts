import { describe, expect, it } from "vitest";
import { formatDate } from "../../src/utils/date";
import { resolveSiteIdentity } from "../../src/utils/site";

describe("formatDate", () => {
	it("writes the date in full, whatever the server's time zone", () => {
		expect(formatDate(new Date("2026-03-04T23:30:00Z"))).toBe("March 4, 2026");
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
