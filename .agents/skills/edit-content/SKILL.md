---
name: edit-content
description: Change words, links, menus, pages or news posts on the Trinorse site. Use for any content request - fix a typo, update the donate page, add a news post, change the menu. Decides between the live site and the seed file.
---

# Edit content

Content lives in two places. Pick the right one first.

| The user wants | Change | How |
| --- | --- | --- |
| The live site to change now | The live database | The admin at `/_emdash/admin`, or the `emdash` CLI |
| The starting content for a new or test site to change | `seed/seed.json` | `content-editor` agent, then `/ship` |
| Both | Both | Seed first, then live |

If you cannot tell which, ask once. Most editors mean the live site.

## Live site

An editor can do this without you: point them to `docs/editor-guide.md` if they would rather do it themselves.

To do it for them, load the `emdash-cli` skill and follow it. In short:

1. `npx emdash whoami --url https://beta.trinorse.org` (use `https://trinorse.org` after launch) to confirm the target and that you are signed in. If not, the user runs `npx emdash login` with the same `--url`.
2. Read the entry before you write: `npx emdash content get pages <slug> --url …`.
3. Make the change as a **draft**, show the user the preview link, and publish only when they say so.

Never bulk-edit or delete live content without the user naming the entries.

## Seed

Start the `content-editor` agent with: the page or post slug, the exact new wording, and the block it belongs in. Then run `/ship`.

## Always

- Do not invent facts about Trinorse. If you lack a number, name, quote or address, ask for it or leave a "Replace this…" line and say so.
- Plain words, short sentences, active voice.
- A photo of a real person needs that person's consent. Ask the user to confirm it.
