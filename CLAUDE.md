# trinorse.org

The website for Trinorse, a nonprofit. EmDash CMS (built on Astro) on Cloudflare Workers, with D1 for data and R2 for media. Editors change content in the admin at `/_emdash/admin`; code changes go through pull requests.

## Commands

```bash
pnpm dev            # local site at http://localhost:4321
pnpm check          # types + seed validation + unit tests (seconds)
pnpm test:e2e       # browser tests: every page, links, accessibility
pnpm screenshots    # PNGs of every page into .screenshots/
pnpm build          # production build
```

`pnpm dev` detaches when an agent runs it: stop it with `pnpm exec astro dev stop`, read its output with `pnpm exec astro dev logs`.

A fresh local database is empty. Open `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin` once to finish setup and load `seed/seed.json` (the tests do this themselves). To start over: stop the server, `rm -rf .wrangler/state`, start again.

## Where things are

| Path | What |
| --- | --- |
| `seed/seed.json` | Schema, block types, menus and sample content for a new database |
| `src/components/blocks/` | One Astro component per block an editor can add |
| `src/pages/` | Routes: `/`, `/{page}`, `/news`, `/news/{post}` |
| `src/styles/theme.css` | Brand overrides. Do not edit `tokens.css` for looks |
| `docs/design-system.md`, `public/brand/` | Brand colours, type and logo rules; the logo files |
| `tests/routes.ts` | Pages the browser tests and screenshots visit |
| `wrangler.jsonc`, `docs/deploy.md` | Cloudflare setup |
| `AGENTS.md` | Full reference for blocks, design rules and EmDash traps |

`AGENTS.md` is long. Read the section you need (`Grep` for the heading), not the whole file.

## Spend tokens with care

Do the thinking in the main session and hand the doing to a cheaper agent. Give each agent the file paths and the exact change; take back only its short report.

| Job | Agent | Model |
| --- | --- | --- |
| Run checks and tests, report failures | `verifier` | Haiku |
| Change wording, menus or sample content | `content-editor` | Haiku |
| Take screenshots, write the PR text | `pr-writer` | Haiku |
| Build or change blocks, pages, styles | `site-builder` | Sonnet |
| Design choices, reviews, anything unclear | main session | — |

Skills that chain these: `/ship`, `/edit-content`, `/add-block`, `/deploy-cloudflare`. EmDash's own skills (`building-emdash-site`, `emdash-cli`, `creating-plugins`) hold the API detail; load one only when the task needs it.

## Rules

- The seed only fills a new database. The live site's content lives in D1. A seed change does not reach production: say so in the PR, and make the same change in the admin (or with the `emdash` CLI) when it must go live.
- Never invent facts about Trinorse: no made-up numbers, quotes, people, tax status or contact details. Use a clear "Replace this…" line and tell the user.
- Every pull request follows `.github/pull_request_template.md`, in plain words a non-coder can follow. CI adds screenshots as a comment.
- Add a page to the seed, add it to `tests/routes.ts`.
- `pnpm check` and `pnpm test:e2e` pass before you push. Never skip or weaken a test to get there.
- No secrets in the repo. Cloudflare secrets go in with `wrangler secret put`.
