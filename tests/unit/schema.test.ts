import { describe, expect, it } from "vitest";
import { eventJsonLd, faqJsonLd, parseEventHours } from "../../src/utils/schema";
import { fixSitemap } from "../../src/utils/sitemap";

const page = {
	origin: "https://example.org",
	name: "The Park",
	url: "https://example.org/events/x",
	image: "https://example.org/x.jpg",
};

describe("parseEventHours", () => {
	it.each([
		["11 AM–3 PM", { start: "11:00", end: "15:00" }],
		["5:30–7 PM", { start: "17:30", end: "19:00" }],
		["9:30 AM–12 PM", { start: "09:30", end: "12:00" }],
		["6 p.m.", { start: "18:00" }],
		["10 am to 2 pm", { start: "10:00", end: "14:00" }],
	])("reads %s", (text, hours) => expect(parseEventHours(text)).toEqual(hours));

	it.each(["August 15 and 16, 11 AM–4 PM", "11–2 PM", "All day", "5", "", undefined])(
		"does not guess at %s",
		(text) => expect(parseEventHours(text)).toEqual({}),
	);
});

describe("eventJsonLd", () => {
	it("uses the park's winter offset, and gives only the day when no hours are set", () => {
		const event = { title: "Nordic Day", event_date: "2026-02-07T17:00:00.000Z" };
		expect(eventJsonLd({ ...event, event_time: "11 AM–3 PM" }, page).startDate).toBe(
			"2026-02-07T11:00:00-06:00",
		);
		const undated = eventJsonLd(event, page);
		expect(undated.startDate).toBe("2026-02-07");
		expect(undated).not.toHaveProperty("endDate");
		expect(undated).not.toHaveProperty("location");
	});
});

describe("faqJsonLd", () => {
	const faq = (answer: string) =>
		faqJsonLd([
			{ _type: "marketing_faq", _version: 1, _key: "k", items: [{ question: "How?", answer }] },
		]);

	it("leaves out answers that are still starter text", () => {
		expect(faq("Yes.\n\nReplace this with your EIN.")).toBeUndefined();
		expect(faq("Email us.")).toMatchObject({ mainEntity: [{ name: "How?" }] });
	});
});

describe("fixSitemap", () => {
	const url = (path: string, day: string) =>
		`  <url>\n    <loc>https://example.org${path}</loc>\n    <lastmod>${day}</lastmod>\n  </url>`;

	it("gives the home page its real address", () => {
		expect(fixSitemap(url("/home", "2026-01-01"), "pages")).toContain("<loc>https://example.org/</loc>");
	});

	it("adds the list page once, dated by its newest entry", () => {
		const xml = [url("/events/a", "2026-01-01"), url("/events/b", "2026-03-01")].join("\n");
		const fixed = fixSitemap(xml, "events");
		expect(fixed.match(/<url>/g)).toHaveLength(3);
		expect(fixed).toContain(url("/events", "2026-03-01"));
	});
});
