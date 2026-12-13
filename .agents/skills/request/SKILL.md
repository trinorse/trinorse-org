---
name: request
description: The front door for any change to the Trinorse site asked for in plain words - "add an events page", "make the donate button bigger", "the menu looks wrong on my phone", "I have an idea". Turns the wish into a short plan with a clear finish line, builds it with the right agent, reviews it and opens a pull request. Use when the user describes what they want and names no other skill.
---

# Request

The user may not code. Talk about what a visitor or editor will see, never about files, branches or commands. You run every command; they never need a terminal.

## 1. Understand (main session, no agents yet)

Say back what you heard in one or two sentences. Ask only what you cannot work out, at most three questions in one go, each with a suggested answer. Good questions: who is it for, what words or photos go in it, which page. Do not ask about technology.

If the wish is large (several pages, a new feature such as sign-ups or payments), split it into steps that each make one pull request, and do the first.

## 2. Route

| The wish is about | Do this |
| --- | --- |
| Words, photos, menus, a news post on the live site | `/edit-content` (no pull request needed) |
| A layout no current block can make | `/add-block` |
| Colours, type, spacing, how a block or page looks or behaves | `site-builder` agent |
| Going live, the domain, a failed deploy | `/deploy-cloudflare` |
| A question about how the site works | Answer it. `Grep` `AGENTS.md` or the docs for the section; change nothing |

An editor can already build a new page out of existing blocks in the admin. Say so before you write code for one.

## 3. Set the finish line

Write "Done means" as two to five lines a person can check in a browser, and show it to the user before building:

> Done means:
> 1. The menu has an "Events" link.
> 2. `/events` lists upcoming events, soonest first.
> 3. It reads well on a phone.

Small, clear requests (a wording fix, one colour): go straight on. Anything else: wait for a yes.

## 4. Build

Start from an up-to-date `main` on a new branch named for the change (`add-events-page`). Hand the work to the agent from step 2 with: the "Done means" list, the file paths, and the exact words to use. Never invent facts about Trinorse; leave a "Replace this…" line and tell the user.

Then look at it yourself: `SHOT_PATHS=/events pnpm screenshots`, read the PNG, and compare it with every "Done means" line. Send the agent back with what is off. Stop when each line is met, not before, and not after: no extras the user did not ask for.

## 5. Open the pull request

Run `/done`. It verifies, reviews, commits and opens the pull request.

## 6. Hand back

Tell the user, in this order and in under ten lines:

1. What they can now see, and the pull request link.
2. What to do next: look at the pictures in the pull request, then press **Ready for review** and **Merge** to put it on the live site, or tell you what to change.
3. Anything they must supply ("Replace this…" lines) or do in the admin (seed changes do not reach the live site).

## If you get stuck

After two failed tries at the same problem, stop and tell the user plainly what does not work and what the choices are. Do not weaken a test, and do not keep spending on a third guess.
