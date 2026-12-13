/**
 * The seasonal decoration: a treeline, a corner sprig, a ground strip and
 * falling pieces (snow, petals, sparks, leaves). Everything is drawn here, on
 * the server, as plain SVG strings, so the page needs no script. The maths and
 * seeds come from the design reference; do not "tidy" them or the art moves.
 *
 * Results are memoised per season, so each is built once per worker.
 */
import type { Season } from "./season";

type Rnd = () => number;

/** Tiny seeded random numbers, so the art is the same on every request. */
const rnd = (seed: number): Rnd => {
	let s = seed;
	return () => {
		s = (s * 9301 + 49297) % 233280;
		return s / 233280;
	};
};

/** Trim long decimals so the markup stays small. */
const tidy = (d: string) => d.replace(/-?\d+\.\d{2,}/g, (m) => String(+Number(m).toFixed(1)));

const circ = (x: number, y: number, r: number) =>
	`M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`;

const leaf = (x: number, y: number, r: number, a: number) => {
	const c = Math.cos(a);
	const s = Math.sin(a);
	const P = (u: number, v: number) =>
		`${(x + u * c - v * s).toFixed(1)},${(y + u * s + v * c).toFixed(1)}`;
	return `M${P(0, -r)}C${P(r * 0.8, -r * 0.5)} ${P(r * 0.6, r * 0.5)} ${P(0, r * 0.9)}C${P(-r * 0.6, r * 0.5)} ${P(-r * 0.8, -r * 0.5)} ${P(0, -r)}Z`;
};

const flower = (x: number, y: number, r: number) => {
	let d = "";
	for (let k = 0; k < 5; k++) {
		const a = k * 1.2566;
		d += circ(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.85);
	}
	return d;
};

// ---- Falling pieces -------------------------------------------------------

type Kind = "snow" | "leaf" | "petal" | "dot" | "spark";

const SHAPES: Record<Kind, string> = {
	snow: "M0,-9V9M-7.8,-4.5L7.8,4.5M-7.8,4.5L7.8,-4.5M-3,-7L0,-4.5L3,-7M-3,7L0,4.5L3,7",
	leaf: "M0,-9C7,-5 6,5 0,8C-6,5 -7,-5 0,-9Z",
	petal: "M0,-6C5,-6 5,6 0,6C-5,6 -5,-6 0,-6Z",
	dot: "M-3.5,0a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0",
	spark: "M0,-8L2,-2L8,0L2,2L0,8L-2,2L-8,0L-2,-2Z",
};

export type FallZone = "hero" | "panel";

const FALL: Record<FallZone, Record<Season, { kind: Kind; cols: string[] }>> = {
	hero: {
		winter: { kind: "snow", cols: ["#6f9bb8", "#8fb3c9", "#2c6682"] },
		spring: { kind: "petal", cols: ["#f4b6c2", "#e98fa3", "#c9a3e0"] },
		summer: { kind: "spark", cols: ["#e2a72e", "#f3c24a"] },
		autumn: { kind: "leaf", cols: ["#e88c27", "#b3291d", "#f3b23a", "#9a4a12"] },
	},
	panel: {
		winter: { kind: "snow", cols: ["#f5f0e3", "#b9d0de"] },
		spring: { kind: "petal", cols: ["#f4b6c2", "#f5f0e3"] },
		summer: { kind: "dot", cols: ["#f3c24a", "#f6d77a"] },
		autumn: { kind: "leaf", cols: ["#e88c27", "#ca261e", "#f3b23a"] },
	},
};

const FALL_COUNT: Record<FallZone, number> = { hero: 14, panel: 20 };
const FALL_SEED: Record<FallZone, number> = { hero: 21, panel: 34 };

function bits(kind: Kind, n: number, seed: number, cols: string[], zone: FallZone) {
	const r = rnd(seed);
	let out = "";
	for (let i = 0; i < n; i++) {
		const size = 12 + r() * 12;
		const left = (r() * 92).toFixed(1);
		const top = zone === "hero" ? (r() * 75).toFixed(1) : (r() * 55).toFixed(1);
		const dur = (9 + r() * 8).toFixed(1);
		const delay = (-r() * 16).toFixed(1);
		const c = cols[i % cols.length];
		const stroked = kind === "snow";
		const fill = stroked ? "none" : c;
		const stroke = stroked ? c : "none";
		const sw = stroked ? 1.8 : 0;
		const common = `width:${size.toFixed(0)}px;height:${size.toFixed(0)}px;animation-duration:${dur}s;animation-delay:${delay}s`;
		let cls = "tn-fall";
		let style: string;
		if (zone === "hero") {
			style = `left:${left}%;top:${top}%;${common}`;
		} else {
			// Night panel: the words sit in the middle, so on a wide panel the pieces
			// keep to two side bands (outer ~16% and the far ~11%), clear of the
			// text column even after the drift while they fall. On a phone, half of them
			// (the odd ones are hidden) keep to a short band above the headline and
			// the strip between the buttons and the ground. See theme.css.
			const wide = i % 2 ? 79 + (Number(left) / 92) * 11 : 2 + (Number(left) / 92) * 14;
			const k = i >> 1;
			const mobileLeft = (4 + (Number(top) / 55) * 80).toFixed(1);
			const mobileTop =
				k < 5 ? `${(14 + (Number(left) / 92) * 30).toFixed(0)}px` : `calc(100% - ${(132 - (Number(left) / 92) * 26).toFixed(0)}px)`;
			cls += " tn-fall--panel";
			style = `--l:${wide.toFixed(1)}%;--t:${top}%;--ml:${mobileLeft}%;--mt:${mobileTop};${common}`;
		}
		out += `<svg class="${cls}" viewBox="-10 -10 20 20" style="${style}"><path d="${SHAPES[kind]}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/></svg>`;
	}
	return out;
}

const fallCache = new Map<string, string>();

/** About 14 pieces for a hero crest zone, about 20 for the night panel. */
export function fallingPieces(season: Season, zone: FallZone): string {
	const key = `${zone}:${season}`;
	let html = fallCache.get(key);
	if (html === undefined) {
		const { kind, cols } = FALL[zone][season];
		html = bits(kind, FALL_COUNT[zone], FALL_SEED[zone], cols, zone);
		fallCache.set(key, html);
	}
	return html;
}

// ---- Treeline -------------------------------------------------------------

interface TreeSpec {
	back: string;
	front: string;
	snow?: boolean;
	broad?: number;
	r1?: string;
	r2?: string;
	dots?: boolean;
	dotC?: string;
}

const TREELINE: Record<Season, TreeSpec> = {
	winter: { back: "#5d7f63", front: "#2f5132", snow: true },
	spring: { back: "#8fbf78", front: "#3d7335", broad: 0.45, r1: "#9ccf6e", r2: "#f4b6c2", dots: true, dotC: "#f3c24a" },
	summer: { back: "#5f8a5a", front: "#2f5132", broad: 0.5, r1: "#3d7335", r2: "#4f8c3f" },
	autumn: { back: "#c98b4a", front: "#2f5132", broad: 0.55, r1: "#e88c27", r2: "#b8501a" },
};

function treelineSvg(season: Season): string {
	const t = TREELINE[season];
	const r = rnd(7);
	let back = "";
	let front = "";
	let caps = "";
	let round = "";
	let round2 = "";
	let dots = "";
	const pine = (x: number, h: number, w: number, cap?: boolean) => {
		const b = 130;
		let d = `M${x - w * 0.5},${b}L${x},${b - h * 0.6}L${x + w * 0.5},${b}Z`;
		d += `M${x - w * 0.38},${b - h * 0.34}L${x},${b - h}L${x + w * 0.38},${b - h * 0.34}Z`;
		if (cap) {
			caps +=
				// The top cap stops below the tip, so a green point shows against a pale page.
				`M${x - w * 0.06},${b - h * 0.9}L${x + w * 0.06},${b - h * 0.9}L${x + w * 0.16},${b - h * 0.72}Q${x},${b - h * 0.66} ${x - w * 0.16},${b - h * 0.72}Z` +
				`M${x - w * 0.3},${b - h * 0.4}L${x - w * 0.12},${b - h * 0.5}L${x + w * 0.12},${b - h * 0.5}L${x + w * 0.3},${b - h * 0.4}Q${x},${b - h * 0.36} ${x - w * 0.3},${b - h * 0.4}Z`;
		}
		return d;
	};
	for (let x = 10; x < 1200; x += 38 + r() * 30) back += pine(x, 50 + r() * 40, 34 + r() * 14, false);
	for (let x = 0; x < 1200; x += 60 + r() * 70) {
		if (t.broad && r() < t.broad) {
			const cx = x;
			const rr = 18 + r() * 12;
			const cy = 130 - rr * 1.9;
			const blob = circ(cx, cy, rr) + circ(cx - rr * 0.7, cy + rr * 0.5, rr * 0.75) + circ(cx + rr * 0.7, cy + rr * 0.5, rr * 0.75);
			if (r() < 0.5) round += blob;
			else round2 += blob;
			front += `M${cx - 3},130L${cx - 3},${cy + rr}L${cx + 3},${cy + rr}L${cx + 3},130Z`;
		} else {
			front += pine(x, 80 + r() * 45, 44 + r() * 18, t.snow);
		}
	}
	front += "M0,124L1200,124L1200,130L0,130Z";
	if (t.dots) for (let i = 0; i < 46; i++) dots += circ(r() * 1200, 118 + r() * 10, 2.6 + r() * 1.6);
	const p = (d: string, fill: string | undefined) =>
		d && fill && fill !== "none" ? `<path d="${tidy(d)}" fill="${fill}"/>` : "";
	return (
		`<svg viewBox="0 0 1200 130" preserveAspectRatio="xMidYMax slice" focusable="false">` +
		p(back, t.back) +
		p(front, t.front) +
		p(round, t.r1) +
		p(round2, t.r2) +
		p(caps, "#ffffff") +
		p(dots, t.dotC) +
		`</svg>`
	);
}

// ---- Corner sprig ---------------------------------------------------------

function sprigSvg(season: Season): string {
	const pt = (u: number): [number, number] => {
		const a = [235, 8];
		const b = [180, 30];
		const c = [120, 70];
		const d = [40, 150];
		const m = 1 - u;
		return [
			m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0],
			m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1],
		];
	};
	const r = rnd(season.length * 31 + 3);
	let lines = "";
	let a = "";
	let b = "";
	let c = "";
	for (let i = 1; i <= 9; i++) {
		const u = i / 10;
		const p = pt(u);
		const side = i % 2 ? 1 : -1;
		const ang = -0.75 + side * 0.9;
		if (season === "winter") {
			for (let k = -3; k <= 3; k++) {
				const an = ang + k * 0.18;
				lines += `M${p[0].toFixed(1)},${p[1].toFixed(1)}l${(Math.cos(an) * 26).toFixed(1)},${(Math.sin(an) * 26).toFixed(1)}`;
			}
			a += circ(p[0] + Math.cos(ang) * 10, p[1] + Math.sin(ang) * 10 - 6, 7 + r() * 3);
		} else if (season === "spring") {
			a += flower(p[0] + Math.cos(ang) * 16, p[1] + Math.sin(ang) * 16, 6);
			b += circ(p[0] + Math.cos(ang) * 16, p[1] + Math.sin(ang) * 16, 3.5);
			c += leaf(p[0] + Math.cos(ang + 1.2) * 12, p[1] + Math.sin(ang + 1.2) * 12, 9, ang + 1.2 + 1.57);
		} else {
			const d = leaf(p[0] + Math.cos(ang) * 18, p[1] + Math.sin(ang) * 18, 15 + r() * 4, ang + 1.57);
			if (i % 3 === 0) a += d;
			else if (i % 3 === 1) b += d;
			else c += d;
		}
	}
	let lineC = "none";
	let lineW = 0;
	let aFill = "none";
	let bFill = "none";
	let cFill = "none";
	if (season === "winter") {
		lineC = "#2f5132";
		lineW = 3;
		aFill = "#ffffff";
	} else if (season === "spring") {
		aFill = "#f4b6c2";
		bFill = "#f3c24a";
		cFill = "#7fbf5a";
	} else if (season === "summer") {
		aFill = "#2f5132";
		bFill = "#3d7335";
		cFill = "#4f8c3f";
	} else {
		aFill = "#e88c27";
		bFill = "#b3291d";
		cFill = "#f3b23a";
	}
	const fill = (d: string, f: string) => (d && f !== "none" ? `<path d="${tidy(d)}" fill="${f}"/>` : "");
	return (
		`<svg viewBox="0 0 240 190" focusable="false">` +
		`<path d="M235,8C180,30 120,70 40,150" fill="none" stroke="#6a4428" stroke-width="5" stroke-linecap="round"/>` +
		(lines && lineC !== "none"
			? `<path d="${tidy(lines)}" fill="none" stroke="${lineC}" stroke-width="${lineW}" stroke-linecap="round"/>`
			: "") +
		fill(a, aFill) +
		fill(b, bFill) +
		fill(c, cFill) +
		`</svg>`
	);
}

// ---- Ground strip (night panel) -------------------------------------------

function groundSvg(season: Season): string {
	const r = rnd(11 + season.length);
	const wave = (base: number, amp: number, step: number) => {
		let d = `M0,110L0,${base}`;
		for (let x = 0; x <= 1200; x += step) d += `Q${x + step / 2},${base - amp - r() * amp} ${x + step},${base}`;
		return `${d}L1200,110Z`;
	};
	const mound = wave(70, 18, 200);
	const mound2 = wave(88, 10, 140);
	let bits = "";
	let bits2 = "";
	let moundFill: string;
	let mound2Fill: string;
	let bitsFill: string;
	let bits2Fill = "none";
	if (season === "winter") {
		moundFill = "#dbe6ed";
		mound2Fill = "#f5f0e3";
		for (let i = 0; i < 30; i++) bits += circ(r() * 1200, 96 + r() * 12, 2 + r() * 2);
		bitsFill = "#ffffff";
	} else if (season === "spring") {
		moundFill = "#3d7335";
		mound2Fill = "#2f5132";
		for (let i = 0; i < 26; i++) {
			const x = r() * 1200;
			const y = 90 + r() * 14;
			bits += flower(x, y, 4);
			bits2 += circ(x, y, 2.4);
		}
		bitsFill = "#f4b6c2";
		bits2Fill = "#f3c24a";
	} else if (season === "summer") {
		moundFill = "#2f5132";
		mound2Fill = "#24402a";
		for (let i = 0; i < 18; i++) bits += flower(r() * 1200, 92 + r() * 12, 3.5);
		bitsFill = "#f5f0e3";
	} else {
		moundFill = "#7a3a14";
		mound2Fill = "#5b2a10";
		for (let i = 0; i < 70; i++) {
			const d = leaf(r() * 1200, 86 + r() * 20, 6 + r() * 3, r() * 6.28);
			if (i % 2) bits += d;
			else bits2 += d;
		}
		bitsFill = "#e88c27";
		bits2Fill = "#f3b23a";
	}
	const p = (d: string, f: string) => (d && f !== "none" ? `<path d="${tidy(d)}" fill="${f}"/>` : "");
	return (
		`<svg viewBox="0 0 1200 110" preserveAspectRatio="xMidYMax slice" focusable="false">` +
		p(mound, moundFill) +
		p(mound2, mound2Fill) +
		p(bits, bitsFill) +
		p(bits2, bits2Fill) +
		`</svg>`
	);
}

// ---- Memoised access --------------------------------------------------------

const memo = <T>(build: (season: Season) => T) => {
	const cache = new Map<Season, T>();
	return (season: Season): T => {
		let value = cache.get(season);
		if (value === undefined) {
			value = build(season);
			cache.set(season, value);
		}
		return value;
	};
};

export const treeline = memo(treelineSvg);
export const sprig = memo(sprigSvg);
export const ground = memo(groundSvg);
