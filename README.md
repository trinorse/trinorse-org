# trinorse.org

The website for Trinorse. Editors change pages and news in a browser; nothing here needs code for day-to-day updates.

![The home page](docs/images/home-desktop.png)

| I want to… | Go to |
| --- | --- |
| Change words, photos, menus or post news | [Editor guide](docs/editor-guide.md) |
| Put the site on Cloudflare, or connect the domain | [Deploy guide](docs/deploy.md) |
| Change how the site looks or works, without coding | [Working with Claude](docs/working-with-claude.md) |
| Change the code yourself | [Developing](#developing), below |

## How it is built

| Part | What we use |
| --- | --- |
| Content management | [EmDash](https://emdashcms.com/), admin at `/_emdash/admin` |
| Site framework | Astro |
| Hosting | Cloudflare Workers |
| Content database | Cloudflare D1 |
| Photos and files | Cloudflare R2 |

## Developing

You need Node 22 or newer and pnpm. With [mise](https://mise.jdx.dev/), `mise install` gets both.

```bash
pnpm install
```

```bash
pnpm dev
```

The first time, open <http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin>. That finishes setup on your machine and loads the sample content. The site is then at <http://localhost:4321>.

| Command | What it does |
| --- | --- |
| `pnpm check` | Type check, validate the sample content, run unit tests |
| `pnpm test:e2e` | Open every page in a browser: loads, links, accessibility |
| `pnpm screenshots` | Save a picture of every page, desktop and phone, to `.screenshots/` |
| `pnpm build` | Production build |

To wipe your local site and start again, stop the server and delete `.wrangler/state`.

## Pull requests

Every change goes through a pull request. The template asks for plain words: what changed, why, and how to check it. A few minutes after you open one, CI posts a comment with pictures of every page as it looks with your change, so a reviewer can say yes without running anything.

Merging to `main` deploys the site, once the tests pass.

## Working with Claude Code

This repo is set up so an AI agent does the routine work on the cheapest model that can do it well.

| Say | What happens |
| --- | --- |
| `/edit-content` | Changes wording, menus, pages or news |
| `/add-block` | Adds a new kind of page section for editors |
| `/done` | Runs the tests, takes screenshots, opens the pull request |
| `/deploy-cloudflare` | First-time Cloudflare setup, or fixes a failed deploy |

The agents live in `.claude/agents/`, the skills in `.agents/skills/`, and the ground rules in `CLAUDE.md`.

## Licence

The site template is MIT licensed (see `LICENSE`). Trinorse's own words and photos are Trinorse's.
