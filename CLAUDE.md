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

Node and pnpm versions come from `mise.toml`. If `pnpm` is missing, run `mise install`.

`pnpm dev` detaches when an agent runs it: stop it with `pnpm exec astro dev stop`, read its output with `pnpm exec astro dev logs`.

A fresh local database is empty. Open `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin` once to finish setup and load `seed/seed.json` (the tests do this themselves). To start over: stop the server, `rm -rf .wrangler/state`, start again.

## Where things are

| Path | What |
| --- | --- |
| `seed/seed.json` | Schema, block types, menus and sample content for a new database |
| `src/components/blocks/` | One Astro component per block an editor can add |
| `src/pages/` | Routes: `/`, `/{page}`, `/events`, `/events/{event}`, `/gallery`, `/news`, `/news/{post}` |
| `src/styles/theme.css` | Brand overrides. Do not edit `tokens.css` for looks |
| `docs/design-system.md`, `public/brand/` | Brand colours, type and logo rules; the logo files |
| `docs/email-design.md`, `docs/email/` | How email should look in any mail tool; the HTML template |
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
| Review a change before the pull request | `reviewer` | Sonnet |
| Design choices, reviews, anything unclear | main session | — |

Skills that chain these: `/request` (the front door: any wish in plain words), `/done`, `/edit-content`, `/add-block`, `/deploy-cloudflare`. EmDash's own skills (`building-emdash-site`, `emdash-cli`, `creating-plugins`) hold the API detail; load one only when the task needs it.

Claude Code has built-in `/ship` and `/steward`. A project skill with a built-in's name is hidden, so never name one `ship` or `steward`. Our `/done` replaces `/ship`. `/steward` is fine to use after `/done`, but only when the user types it.

More ways to keep a session small:

- One request, one session. Start a new session (`/clear`) for the next change; the pull request and the repo carry the history.
- Find with `Grep`, then read that part. Never read `seed/seed.json`, `AGENTS.md`, `pnpm-lock.yaml` or the `*.d.ts` files whole.
- Check your work with one screenshot of the changed page (`SHOT_PATHS=/donate pnpm screenshots`), not all of them.
- The built-in `/code-review` costs more than the `reviewer` agent. Use it only when the user asks.

## Working with someone who does not code

Assume the user is not a developer unless they show otherwise. When they describe what they want and name no skill, follow `/request`.

- Speak about what a visitor or editor sees. Leave out file names, branch names and commands unless asked.
- Run every command yourself. Never ask the user to use a terminal, except for a one-time sign-in.
- Before building anything larger than a wording fix, show a short "Done means" list and wait for a yes.
- End with what changed, the pull request link, and the one thing they should do next.
- `docs/working-with-claude.md` is the user's own guide. Keep it true when a skill changes.

## Rules

- The seed only fills a new database. The live site's content lives in D1. A seed change does not reach production: say so in the PR, and make the same change in the admin (or with the `emdash` CLI) when it must go live.
- Never invent facts about Trinorse: no made-up numbers, quotes, people, tax status or contact details. Use a clear "Replace this…" line and tell the user.
- Every pull request follows `.github/pull_request_template.md`, in plain words a non-coder can follow. CI adds screenshots as a comment.
- Add a page to the seed, add it to `tests/routes.ts`.
- `pnpm check` and `pnpm test:e2e` pass before you push. Never skip or weaken a test to get there.
- No secrets in the repo. Cloudflare secrets go in with `wrangler secret put`.
