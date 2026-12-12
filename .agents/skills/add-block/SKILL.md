---
name: add-block
description: Add a new kind of content block editors can place on a page (for example an events list, a donation tiers row, a photo gallery, a newsletter sign-up), or change the fields of an existing block. Use when a page needs a layout the current blocks cannot make.
---

# Add or change a block

First check that no existing block does the job: `Grep "^| \`marketing_" AGENTS.md` lists all eleven with their fields. Reusing one costs nothing; a new one is code to keep.

## Plan (main session)

Settle these before you hand off, and write them down in the brief:

- The block's name and its label in the editor.
- Its fields: slug, label, type, which are required. Labels are the only help an editor gets, so make them say what to type.
- What it looks like with every optional field empty.
- One sample use to put in the seed.

Limits to design within: no nested groups, no repeater inside a repeater, `headline` first and `anchor_id` last.

## Build (`site-builder` agent, Sonnet)

Give it the plan and this list:

1. `seed/seed.json`: add the type to `blockTypes` (version 1) and to the `pages` collection's `allowedTypes`. To change an existing block: a compatible change (a new optional field, a new label) amends the active version; a breaking change needs a new version. Read "blockTypes" in `.agents/skills/building-emdash-site/references/schema-and-seed.md` first.
2. `src/components/blocks/<Name>.astro`: the component, modelled on `Split.astro`.
3. Register it in `src/components/blocks/index.ts` and `src/components/MarketingBlocks.astro`.
4. Any new icon: add under `include.ph` in `astro.config.mjs`.
5. Put one sample of the block on a seeded page so tests and screenshots cover it.
6. Add a row for the block to the table in `AGENTS.md`.
7. Reset the local database so types regenerate, then `pnpm check` and `pnpm test:e2e`.

## After

Look at the screenshot of the page yourself (`pnpm screenshots`, then read the PNG) before `/ship`. Tell the user that the live site gets the new block type on deploy, but that an editor adds it to live pages by hand.
