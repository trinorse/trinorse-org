import { describe, expect, it } from "vitest";
import { resolveSeason, seasonForDate } from "../../src/utils/season";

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
});

describe("resolveSeason", () => {
	it("uses the calendar when the setting is auto, blank or unknown", () => {
		expect(resolveSeason(day("2027-07-04"), "auto")).toBe("summer");
		expect(resolveSeason(day("2027-07-04"), undefined)).toBe("summer");
		expect(resolveSeason(day("2027-07-04"), "monsoon")).toBe("summer");
	});

	it("lets the setting force a season, such as winter after early snow", () => {
		expect(resolveSeason(day("2027-11-10"), "winter")).toBe("winter");
	});

	it("lets a preview address beat the setting", () => {
		expect(resolveSeason(day("2027-11-10"), "winter", "spring")).toBe("spring");
		expect(resolveSeason(day("2027-11-10"), "winter", "nonsense")).toBe("winter");
	});
});
