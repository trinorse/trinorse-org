import { describe, expect, it } from "vitest";
import { CRESTS, SEASONS, resolveSeason, seasonForDate } from "../../src/utils/season";

const day = (iso: string) => new Date(`${iso}T12:00:00Z`);

describe("seasonForDate", () => {
	it("follows the calendar", () => {
		expect(seasonForDate(day("2026-12-13"))).toBe("winter");
		expect(seasonForDate(day("2027-02-28"))).toBe("winter");
		expect(seasonForDate(day("2027-03-01"))).toBe("spring");
		expect(seasonForDate(day("2027-06-01"))).toBe("summer");
		expect(seasonForDate(day("2027-09-01"))).toBe("autumn");
		expect(seasonForDate(day("2027-11-30"))).toBe("autumn");
	});

	it("turns over at midnight in Chicago, not UTC", () => {
		// 2027-06-01 03:00 UTC is still 22:00 on 31 May in Chicago (CDT).
		expect(seasonForDate(new Date("2027-06-01T03:00:00Z"))).toBe("spring");
		expect(seasonForDate(new Date("2027-06-01T05:30:00Z"))).toBe("summer");
		// 2027-12-01 05:30 UTC is 23:30 on 30 Nov in Chicago (CST).
		expect(seasonForDate(new Date("2027-12-01T05:30:00Z"))).toBe("autumn");
		expect(seasonForDate(new Date("2027-12-01T06:30:00Z"))).toBe("winter");
		// 2027-03-01 05:30 UTC is still 28 Feb in Chicago.
		expect(seasonForDate(new Date("2027-03-01T05:30:00Z"))).toBe("winter");
	});
});

describe("resolveSeason", () => {
	it("uses the calendar when nothing valid is set", () => {
		expect(resolveSeason(day("2027-07-04"))).toBe("summer");
		expect(resolveSeason(day("2027-07-04"), { forced: "auto" })).toBe("summer");
		expect(resolveSeason(day("2027-07-04"), { forced: "monsoon", fallback: "" })).toBe("summer");
	});

	it("lets the admin setting force a season, such as winter after early snow", () => {
		expect(resolveSeason(day("2027-11-10"), { forced: "winter" })).toBe("winter");
	});

	it("keeps the wrangler SEASON var as a fallback below the admin setting", () => {
		expect(resolveSeason(day("2027-11-10"), { fallback: "spring" })).toBe("spring");
		expect(resolveSeason(day("2027-11-10"), { forced: "winter", fallback: "spring" })).toBe(
			"winter",
		);
		expect(resolveSeason(day("2027-11-10"), { forced: "auto", fallback: "spring" })).toBe(
			"spring",
		);
	});

	it("lets a preview address beat everything", () => {
		const choices = { forced: "winter", fallback: "summer" };
		expect(resolveSeason(day("2027-11-10"), { ...choices, preview: "spring" })).toBe("spring");
		expect(resolveSeason(day("2027-11-10"), { ...choices, preview: "nonsense" })).toBe("winter");
	});
});

describe("CRESTS", () => {
	it("has a crest with alt text for every season", () => {
		for (const season of SEASONS) {
			expect(CRESTS[season].file).toMatch(/^tri-norse-/);
			expect(CRESTS[season].alt.length).toBeGreaterThan(10);
		}
	});
});
