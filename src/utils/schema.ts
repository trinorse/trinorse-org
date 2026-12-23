import type { Event, Page } from "../../emdash-env";
import { toParagraphs } from "./text";
import { parkDay, PARK_TIME_ZONE } from "./date";

/**
 * Structured data (schema.org JSON-LD): the facts search engines and AI
 * assistants read about the club, its events and its answers.
 *
 * Only facts the site already states belong here. When the address, email or
 * a social link changes on the Contact page, change it here too.
 */
export type JsonLd = Record<string, unknown>;

const PARK_ADDRESS = {
	streetAddress: "1001 County Road O",
	addressLocality: "Nekoosa",
	addressRegion: "WI",
	postalCode: "54457",
};
const CLUB_NAME = "Tri-Norse Ski Club";
const CLUB_EMAIL = "info@trinorse.org";
const CLUB_PROFILES = [
	"https://www.facebook.com/trinorse/",
	"https://www.youtube.com/channel/UCExHCkYtwW58byY0SkWYEYQ",
];

const postalAddress = (address: typeof PARK_ADDRESS): JsonLd => ({
	"@type": "PostalAddress",
	...address,
	addressCountry: "US",
});

interface Site {
	origin: string;
	name: string;
}

/** The club and the park it runs. Every page carries this one. */
export function organizationJsonLd({ origin, name }: Site, description?: string): JsonLd {
	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "NGO",
				"@id": `${origin}/#organization`,
				name,
				alternateName: CLUB_NAME,
				url: `${origin}/`,
				logo: `${origin}/brand/tri-norse-crest.jpg`,
				...(description && { description }),
				email: CLUB_EMAIL,
				address: postalAddress(PARK_ADDRESS),
				nonprofitStatus: "https://schema.org/Nonprofit501c3",
				sameAs: CLUB_PROFILES,
			},
			{
				"@type": "SportsActivityLocation",
				"@id": `${origin}/#park`,
				name,
				url: `${origin}/`,
				image: `${origin}/brand/share-card.jpg`,
				email: CLUB_EMAIL,
				address: postalAddress(PARK_ADDRESS),
				parentOrganization: { "@id": `${origin}/#organization` },
			},
		],
	};
}

export interface Crumb {
	name: string;
	path: string;
}

/** The trail from Home to this page. */
export function breadcrumbJsonLd(origin: string, crumbs: Crumb[]): JsonLd {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [{ name: "Home", path: "/" }, ...crumbs].map((crumb, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: crumb.name,
			item: `${origin}${crumb.path}`,
		})),
	};
}

const CLOCK = String.raw`(\d{1,2})(?::([0-5]\d))?\s*([ap])?\.?m?\.?`;
const EVENT_HOURS = new RegExp(String.raw`^\s*${CLOCK}(?:\s*(?:[-–—]|to)\s*${CLOCK})?\s*$`, "i");

function clock24(hour: string, minute = "00", half: string): string | undefined {
	const h = Number(hour);
	if (h < 1 || h > 12) return undefined;
	const h24 = (h % 12) + (half.toLowerCase() === "p" ? 12 : 0);
	return `${String(h24).padStart(2, "0")}:${minute}`;
}

/**
 * Reads hours as editors type them, such as "11 AM–3 PM" or "5:30–7 PM".
 * Anything else ("August 15 and 16, 11 AM–4 PM") gives nothing: a missing time
 * does less harm than a wrong one.
 */
export function parseEventHours(text: string | null | undefined): { start?: string; end?: string } {
	const match = EVENT_HOURS.exec(text ?? "");
	if (!match) return {};
	const [, startHour, startMinute, startHalf, endHour, endMinute, endHalf] = match;
	if (!startHour) return {};
	if (!endHour) {
		return startHalf ? { start: clock24(startHour, startMinute, startHalf) } : {};
	}
	const half = startHalf ?? endHalf;
	if (!half || !endHalf) return {};
	const start = clock24(startHour, startMinute, half);
	const end = clock24(endHour, endMinute, endHalf);
	// "11–2 PM" would read as 11 PM to 2 PM, and a party past midnight ends the next day.
	if (!start || !end || end <= start) return {};
	return { start, end };
}

/** A park day and clock time with its UTC offset, such as "2026-10-17T11:00:00-05:00". */
function parkDateTime(day: string, time: string): string {
	const offsetAt = (instant: Date) =>
		new Intl.DateTimeFormat("en-US", { timeZone: PARK_TIME_ZONE, timeZoneName: "longOffset" })
			.formatToParts(instant)
			.find((part) => part.type === "timeZoneName")
			?.value.replace("GMT", "") || "+00:00";
	// Central time is 5 or 6 hours behind UTC, so this instant is within an hour of the real one.
	return `${day}T${time}:00${offsetAt(new Date(`${day}T${time}:00-06:00`))}`;
}

const US_ADDRESS = /^(.+),\s*([^,]+),\s*([A-Z]{2})\s+(\d{5}(?:-\d{4})?)$/;

function eventLocation(place: string, { origin, name }: Site): JsonLd {
	const match = US_ADDRESS.exec(place.trim());
	if (!match) return { "@type": "Place", name: place.trim(), address: place.trim() };
	const [, streetAddress = "", addressLocality = "", addressRegion = "", postalCode = ""] = match;
	const address = postalAddress({ streetAddress, addressLocality, addressRegion, postalCode });
	return streetAddress === PARK_ADDRESS.streetAddress && postalCode === PARK_ADDRESS.postalCode
		? { "@type": "Place", "@id": `${origin}/#park`, name, address }
		: { "@type": "Place", name: streetAddress, address };
}

interface EventPage extends Site {
	url: string;
	image: string;
	description?: string | null;
}

/** One event, as Google's event listings and AI assistants read it. */
export function eventJsonLd(
	event: Pick<Event, "title" | "event_date" | "event_time" | "place">,
	{ url, image, description, ...site }: EventPage,
): JsonLd {
	const day = parkDay(event.event_date);
	const { start, end } = parseEventHours(event.event_time);
	return {
		"@context": "https://schema.org",
		"@type": "Event",
		"@id": `${url}#event`,
		name: event.title,
		url,
		startDate: start ? parkDateTime(day, start) : day,
		...(end && { endDate: parkDateTime(day, end) }),
		eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
		...(event.place?.trim() && { location: eventLocation(event.place, site) }),
		image: [image],
		...(description && { description }),
		organizer: {
			"@type": "NGO",
			"@id": `${site.origin}/#organization`,
			name: site.name,
			url: `${site.origin}/`,
		},
	};
}

/** Starter text still waiting for real words. It must never reach an answer engine. */
const isPlaceholder = (text: string) => /\breplace this\b/i.test(text);

/** The page's questions and answers, leaving out any answer that is still starter text. */
export function faqJsonLd(blocks: Page["content"]): JsonLd | undefined {
	const questions = (blocks ?? [])
		.flatMap((block) => (block._type === "marketing_faq" ? block.items : []))
		.filter((item) => !isPlaceholder(item.question) && !isPlaceholder(item.answer));
	if (questions.length === 0) return undefined;
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: questions.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: { "@type": "Answer", text: toParagraphs(item.answer).join("\n\n") },
		})),
	};
}
