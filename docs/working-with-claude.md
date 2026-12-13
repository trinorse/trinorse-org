# Working with Claude

How to change how the Trinorse website looks or works by asking Claude. You do not need to code.

To change words, photos, menus or news, you do not need Claude at all: see the [Editor guide](editor-guide.md).

## Start

1. Open Claude Code in the `trinorse-org` folder.
2. Say what you want, in your own words:

   - "Add a page that lists our upcoming events."
   - "The Donate button is hard to see on my phone."
   - "I want a photo gallery on the About page."

That is all. Claude asks a question or two if it needs to, then shows you a short list headed **Done means**. Read it. If it matches what you want, say yes. If not, say what is off.

## What happens next

1. Claude builds the change on a copy of the site, not the live one.
2. It runs the tests, looks at the result itself, and has a second agent review the work.
3. It opens a **pull request**: a page on GitHub that shows the change and waits for your say-so. Claude gives you the link.
4. A few minutes later, pictures of every page appear on the pull request.

## Your part

Open the link and look at the pictures.

- **Happy?** Press **Ready for review**, then **Merge pull request**. The live site updates by itself a few minutes later.
- **Not happy?** Tell Claude what to change. It updates the same pull request.

Nothing reaches the live site until you press Merge. Claude cannot press it for you.

## Good to know

- **One change at a time.** Finish one request, then start a fresh conversation (type `/clear`) for the next. It costs less and Claude stays sharp.
- **Give Claude the facts.** It will not make up numbers, names, quotes or contact details for Trinorse. Where it lacks one it writes "Replace this…" and tells you.
- **Sample content is not live content.** If Claude changes the sample words that fill a new site, it tells you what to change in the admin as well.
- **Be specific and it costs less.** "Make the heading on the Donate page dark green" is cheaper than "make it look better".

## Shortcuts

You never need these, but they work:

| Type | To |
| --- | --- |
| `/request` | Ask for any change (the same as just saying it) |
| `/edit-content` | Change words or menus on the live site |
| `/add-block` | Add a new kind of section editors can place on a page |
| `/done` | The work is finished: check it and open the pull request |
| `/steward` | After the pull request opens: Claude fixes failed checks and answers review comments until you merge or close it (up to a week). It never merges for you. Start it in its own window and leave it there; typing `/clear` in that window ends it |
| `/deploy-cloudflare` | Sort out hosting, the domain or a failed deploy |

## If something goes wrong

Say what you see: "the pull request has a red cross", "the page is blank", "it has been ten minutes and the site has not changed". Claude can read the error and tell you what happened.
