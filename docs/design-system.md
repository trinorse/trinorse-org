# Tri Norse design system

How the site should look, and why. The live values are in `src/styles/theme.css`; this page explains them. Change a value there and the whole site follows.

## Where the look comes from

Four sources: the autumn crest (`public/brand/tri-norse-crest.jpg`), the merch flyer, the photos on the old site's History page (the lodge mural and the pine-board walls), and a photo from the park lookout in autumn. Every colour below was read from those images. Nothing was made up.

The name is written **Tri Norse**: two words, no hyphen.

## Logo

| File | What | Use |
| --- | --- | --- |
| `public/brand/tri-norse-shield.png` | The red and navy TN Ski shield, cut out of the crest | Header, footer, favicon |
| `public/brand/tri-norse-crest.jpg` | The full autumn crest with "Tri Norse Outdoor Park" | Social posts, the About page, print |
| `public/favicon.png`, `public/apple-touch-icon.png` | The shield, sized for browser tabs and phones | Set in `Base.astro` |

The header shows the shield beside the site title. Upload a logo in the admin (Settings) and it replaces both.

Rules:

- Do not redraw, recolour, stretch or tilt the shield.
- Keep clear space around it of at least a quarter of its width.
- Put it on cream, white or navy. Not on red, and not on a busy photo.
- These files were cut from a JPG. Swap in the original artwork (SVG or a large PNG) when you have it.

## Colour

| Name | Light | Dark | Token | Use |
| --- | --- | --- | --- | --- |
| Cream | `#f7f2e5` | `#0e1826` | `--color-bg` | Page background |
| Paper | `#fffdf8` | `#162438` | `--color-surface` | Cards, menus |
| Sand | `#ece4d0` | `#1b2c44` | `--color-sunken` | Panels, icon tiles |
| Navy | `#172741` | `#f5f0e3` | `--color-text` | All text. Never pure black |
| Slate | `#46536a` | `#b8c0cd` | `--color-text-secondary` | Lead lines, menu links |
| Stone | `#586275` | `#929db0` | `--color-muted` | Small print, the quiet half of a headline |
| Shield red | `#b3291d` | `#f0806c` | `--color-brand` | Buttons and links |
| Pine | `#2f5132` | `#8fc79a` | `--color-accent` | Small marks only. Changes with the season: see below |
| Navy panel | `#172741` | `#1b2c44` | `--color-night` | Stats, closing call to action |
| Ember | `#e88c27` | same | in the glows | Soft glows only. Too pale for text |

Rules:

- Red is for the thing you want pressed. One red button in view at a time.
- Pine is a small mark, not a background.
- Ember never carries text: it fails contrast on cream (2.3:1).
- Every text pair above passes WCAG AA (4.5:1) in light and dark. Check a new pair before you use it.

The crest itself uses a brighter red (`#ca261e`). The site uses `#b3291d`, a step darker, so cream text on a button is easy to read.

## Core and seasons

The brand has two layers.

**Core: never changes.** Navy text, shield-red buttons, the navy panel, the shield, the fonts. A visitor should know the site in any month.

**Season: changes four times a year.** The page tint, the panel tint, the small accent, and the glows.

![The home page in winter, spring, summer and autumn](images/seasons.png)

| Season | Months | Page | Panel | Accent (light / dark) | Glow | Taken from |
| --- | --- | --- | --- | --- | --- | --- |
| Winter | Dec to Feb | Snow `#f3f5f4` | `#e3e9ec` | Jacket blue `#2c6682` / `#8fc3dc` | Blue `#417c98` | The lodge mural |
| Spring | Mar to May | `#f6f4e4` | `#e8ecd4` | Leaf `#3d7335` / `#a5d48f` | Green `#7aaa54` | New growth on the pines |
| Summer | Jun to Aug | Cream `#f7f2e5` | Sand `#ece4d0` | Pine `#2f5132` / `#8fc79a` | Lake blue `#7a9bb6` | The lookout photo |
| Autumn | Sep to Nov | Cream `#f7f2e5` | Sand `#ece4d0` | Rust `#9a4a12` / `#f0a557` | Ember `#e88c27` | The crest |

Dark mode keeps one navy page all year; only the accent and glows change.

Two heritage colours sit behind the seasons: **jacket blue** `#417c98` and **lodge wood** `#b7804d`. Use them for colour fields and photos' surroundings, not for text.

### How the site picks a season

- By the calendar, with no one touching it.
- To force one (say, winter after early snow, or autumn held over for a late fall event), set `SEASON` in `wrangler.jsonc` to `winter`, `spring`, `summer` or `autumn` and deploy. Set it back to `auto` after.
- To see any season without changing anything, add `?season=winter` to an address.
- The site does not read the weather. A person decides when the snow counts.

### Email and social posts

Use the same two layers. Email cannot read the site's settings, so copy the hex values.

| Part of the email | Colour |
| --- | --- |
| Top band, with the shield | Navy `#172741` |
| Background | The season's page colour |
| Text | Navy `#172741` |
| Button | Shield red `#b3291d`, cream text `#fdf9ee` |
| One strip or rule under the top band | The season's accent |
| Photo | The park, this season |

- One red button per email.
- Headlines: Oswald where the mail tool allows web fonts; otherwise Impact or Arial Narrow Bold, upper case. Text: Inter, otherwise Arial.
- Change the season's colours and the photo together, on the same day the site changes.

## Type

| Role | Face | Weight | Case | Token |
| --- | --- | --- | --- | --- |
| Headlines, site title, stats | Oswald | 600 | Upper | `--font-display` |
| Text, buttons, menus | Inter | 400 to 600 | Sentence | `--font-body` |
| Card titles | Inter | 600 | Sentence | `--font-heading` |

Oswald is a free Google font, chosen as the nearest match to the tall, heavy capitals on the flyer. If Tri Norse owns the flyer's real font, change the `name:` in `astro.config.mjs`.

Rules:

- Headlines are short. Upper-case Oswald tires the eye past two lines.
- Never set a paragraph in Oswald.
- Article headings inside a news post stay in Oswald, in the case the editor typed.

Sizes: hero `--font-size-display` (46 to 104px), section headline `--font-size-h2` (34 to 54px), body 16px.

## Shape and space

- Corners: cards 16px, photos 20px, large panels 16 to 24px, buttons fully round.
- Sections sit `--section-space` apart (80 to 128px).
- No hairlines between sections. Space, cards and panels do the dividing.

## Photos

The crest shows the park in autumn: trees, a trail, a fire, a skier. Choose photos of the real park in that spirit, with warm light. Do not use stock photos that could be mistaken for the park.

## To change the brand later

1. Colours, sizes and the four seasons: `src/styles/theme.css`.
2. Fonts: the `fonts:` list in `astro.config.mjs`.
3. Logo files: `public/brand/`, or upload one in the admin.
4. Then run `pnpm check` and `pnpm test:e2e`. The browser tests check contrast on every page.
