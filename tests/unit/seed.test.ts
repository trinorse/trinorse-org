import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PUBLIC_ROUTES } from "../routes";

interface Block {
	_type: string;
	_version: number;
	_key: string;
	[field: string]: unknown;
}
interface Entry {
	slug: string;
	status: string;
	data: { title: string; content?: Block[] };
}

const seed = JSON.parse(readFileSync(new URL("../../seed/seed.json", import.meta.url), "utf8"));
const pages: Entry[] = seed.content.pages;
const posts: Entry[] = seed.content.posts;
const blockTypes = new Map<string, number>(
	seed.blockTypes.map((type: { slug: string; currentVersion: number }) => [
		type.slug,
		type.currentVersion,
	]),
);

// Keys the block components can draw. Keep in step with Features.astro and Contact.astro.
const FEATURE_ICONS = new Set(
	"zap shield users chart code globe heart star check lock clock cloud building leaf gauge thermometer plug bell file sun trend".split(
		" ",
	),
);
const CONTACT_ICONS = new Set("email support sales phone chat location".split(" "));

const anchorsByPage = new Map(
	pages.map((page) => [
		page.slug,
		new Set((page.data.content ?? []).map((block) => block.anchor_id).filter(Boolean)),
	]),
);

/** True when a site-relative link points at something the seed creates. */
function resolves(url: string): boolean {
	const [path = "", anchor] = url.split("#");
	if (["/news", "/events", "/gallery"].includes(path)) return true;
	// A download such as /forms/membership.pdf is a file in public/.
	if (/\.[a-z0-9]+$/i.test(path)) return existsSync(new URL(`../../public${path}`, import.meta.url));
	if (path.startsWith("/news/")) return posts.some((post) => `/news/${post.slug}` === path);
	const slug = path === "/" || path === "" ? "home" : path.slice(1);
	const anchors = anchorsByPage.get(slug);
	if (!anchors) return false;
	return anchor ? anchors.has(anchor) : true;
}

/** Every site-relative link in the seed, with where it was found. */
function internalLinks(): Array<{ where: string; url: string }> {
	const links: Array<{ where: string; url: string }> = [];
	const visit = (value: unknown, where: string) => {
		if (Array.isArray(value)) value.forEach((item) => visit(item, where));
		else if (value && typeof value === "object") {
			for (const [field, inner] of Object.entries(value)) {
				if (typeof inner === "string" && field.endsWith("url") && /^[/#]/.test(inner)) {
					links.push({ where: `${where} › ${field}`, url: inner });
				} else visit(inner, where);
			}
		}
	};
	for (const menu of seed.menus) visit(menu.items, `menu "${menu.name}"`);
	for (const page of pages) visit(page.data.content, `page "${page.slug}"`);
	return links;
}

describe("seed", () => {
	it("has a published home page", () => {
		expect(pages.find((page) => page.slug === "home")?.status).toBe("published");
	});

	it("uses only block types it declares, at their current version", () => {
		for (const page of pages) {
			for (const block of page.data.content ?? []) {
				expect(blockTypes.get(block._type), `${page.slug}: ${block._type}`).toBe(block._version);
			}
		}
	});

	it("gives every block on a page its own key", () => {
		for (const page of pages) {
			const keys = (page.data.content ?? []).map((block) => block._key);
			expect(new Set(keys).size, page.slug).toBe(keys.length);
		}
	});

	it("puts at most one hero on a page, so each page has one main heading", () => {
		for (const page of pages) {
			const heroes = (page.data.content ?? []).filter((block) => block._type === "marketing_hero");
			expect(heroes.length, page.slug).toBeLessThanOrEqual(1);
		}
	});

	it("links only to pages, posts and anchors that exist", () => {
		const broken = internalLinks().filter((link) => !resolves(link.url));
		expect(broken).toEqual([]);
	});

	it("uses only icons the components can draw", () => {
		for (const page of pages) {
			for (const block of page.data.content ?? []) {
				if (block._type !== "marketing_features" && block._type !== "marketing_contact") continue;
				const icons = block._type === "marketing_features" ? FEATURE_ICONS : CONTACT_ICONS;
				const items = (block.features ?? block.options ?? []) as Array<{ icon?: string }>;
				for (const item of items) {
					expect(icons.has(item.icon ?? ""), `${page.slug}: icon "${item.icon}"`).toBe(true);
				}
			}
		}
	});

	it("is covered by the route list the browser tests visit", () => {
		const tested = new Set<string>(PUBLIC_ROUTES.map((route) => route.path));
		for (const page of pages) {
			expect(tested.has(page.slug === "home" ? "/" : `/${page.slug}`), page.slug).toBe(true);
		}
	});
});
