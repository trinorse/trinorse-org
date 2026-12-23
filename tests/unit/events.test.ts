import { describe, expect, it } from "vitest";
import { eventLayout, scheduleRows, splitPlace } from "../../src/utils/event";
import { buildIcs, escapeText, foldLine, parseEventTime, parkTimeToUtc } from "../../src/utils/ics";

describe("event layouts", () => {
	it("falls back to the side flyer", () => {
		expect(eventLayout(undefined)).toBe("Side flyer");
		expect(eventLayout("")).toBe("Side flyer");
		expect(eventLayout("Something else")).toBe("Side flyer");
		expect(eventLayout("Day schedule")).toBe("Day schedule");
	});

	it("copes with a missing schedule and splits details into lines", () => {
		expect(scheduleRows(undefined)).toEqual([]);
		expect(scheduleRows([{ title: "Chili", details: "One\n\n Two " }, { time: "3 PM" }])).toEqual([
			{ time: "", title: "Chili", details: ["One", "Two"] },
		]);
	});

	it("splits a place at its first comma", () => {
		expect(splitPlace("1001 County Road O, Nekoosa, WI")).toEqual([
			"1001 County Road O",
			"Nekoosa, WI",
		]);
		expect(splitPlace("The chalet")).toEqual(["The chalet", ""]);
	});
});

describe("event times", () => {
	it("reads ranges and single times", () => {
		expect(parseEventTime("5:30–7 PM")).toEqual({
			start: { hour: 17, minute: 30 },
			end: { hour: 19, minute: 0 },
		});
		expect(parseEventTime("11 AM-3 PM")).toEqual({
			start: { hour: 11, minute: 0 },
			end: { hour: 15, minute: 0 },
		});
		expect(parseEventTime("10 AM")).toEqual({ start: { hour: 10, minute: 0 } });
	});

	it("refuses to guess", () => {
		for (const text of ["", "All day", "10", "Starts at 10 AM", "11–1 PM", "13 PM", "10:75 AM"]) {
			expect(parseEventTime(text), text).toBeNull();
		}
	});

	it("converts park time to UTC on both sides of daylight saving", () => {
		const noon = { hour: 12, minute: 0 };
		expect(parkTimeToUtc("2026-10-17", noon).toISOString()).toBe("2026-10-17T17:00:00.000Z");
		expect(parkTimeToUtc("2026-12-05", noon).toISOString()).toBe("2026-12-05T18:00:00.000Z");
		// The days the clocks change
		expect(parkTimeToUtc("2026-11-01", noon).toISOString()).toBe("2026-11-01T18:00:00.000Z");
		expect(parkTimeToUtc("2026-03-08", noon).toISOString()).toBe("2026-03-08T17:00:00.000Z");
	});
});

describe("calendar file", () => {
	const event = {
		uid: "abc@trinorse.org",
		stamp: new Date("2026-01-02T03:04:05Z"),
		day: "2026-10-17",
		time: "5:30–7 PM",
		title: "Chili, music; fun \\ games",
		place: "1001 County Road O, Nekoosa",
		summary: "Line one\nLine two",
		url: "https://www.trinorse.org/events/x",
	};

	it("writes timed events in UTC with CRLF and escaped text", () => {
		const ics = buildIcs(event);
		expect(ics).toContain("DTSTART:20261017T223000Z\r\nDTEND:20261018T000000Z\r\n");
		expect(ics).toContain("DTSTAMP:20260102T030405Z\r\n");
		expect(ics).toContain("SUMMARY:Chili\\, music\\; fun \\\\ games\r\n");
		expect(ics).toContain("DESCRIPTION:Line one\\nLine two\r\n");
		expect(ics.replaceAll("\r\n", "")).not.toContain("\n");
	});

	it("invents no end for a single time", () => {
		expect(buildIcs({ ...event, time: "10 AM" })).not.toContain("DTEND");
	});

	it("makes an all-day event when the time can't be read", () => {
		const ics = buildIcs({ ...event, time: "Dusk until late", summary: "" });
		expect(ics).toContain("DTSTART;VALUE=DATE:20261017\r\nDTEND;VALUE=DATE:20261018\r\n");
		expect(ics).toContain("DESCRIPTION:Time: Dusk until late\r\n");
	});

	it("folds long lines at 75 bytes without splitting characters", () => {
		const folded = foldLine(`SUMMARY:${"é–".repeat(60)}`);
		for (const line of folded.split("\r\n")) {
			expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
		}
		expect(folded.replaceAll("\r\n ", "")).toBe(`SUMMARY:${"é–".repeat(60)}`);
		expect(escapeText("a\r\nb")).toBe("a\\nb");
	});
});
