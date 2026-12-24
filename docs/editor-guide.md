# Editor guide

How to change the Trinorse website. No code, nothing to install.

## Sign in

1. Go to `https://www.trinorse.org/_emdash/admin`.
2. Sign in with your passkey: your fingerprint, face or device PIN. There is no password to remember.

No account yet? Ask an administrator to invite you from **Users**.

## The editing screen

![The page editor](images/admin-edit.png)

| Where | What it is for |
| --- | --- |
| **Pages** | Home, About, Get involved, Donate, Contact, and any page you add |
| **News** | News posts. They show at `/news`, newest first |
| **Events** | Events. They show at `/events`, upcoming first, then past |
| **Gallery** | Photo albums. They show at `/gallery` |
| **Media** | Your photos and files |
| **Menus** | The links in the header and the footer |
| **Settings** | The site name, tagline and logo |

## Change a page

1. Open **Pages** and pick the page.
2. A page is a stack of blocks: a Hero at the top, then sections such as Features, FAQ or Call to action. Click a block to open it and change its words.
3. Drag a block by its handle to move it. Use **Add block** to add one.
4. Press **Preview** to see it before anyone else does.
5. Publish when you are happy. Visitors see the change straight away.

Made a mistake? Open **Revisions** on the right and go back to an earlier version.

### The blocks

| Block | Use it for |
| --- | --- |
| Hero | The big heading at the top of a page, with up to two buttons |
| Features | Up to twelve short cards with icons: programs, ways to help |
| Text and image | A paragraph beside a photo |
| Text | Longer writing: a story, a policy |
| Stats | Up to six big numbers. Use real ones only |
| Testimonials | Quotes. Use real people who have agreed to be quoted |
| FAQ | Questions and answers |
| Call to action | A bold strip with buttons: Donate, Volunteer |
| Contact options | Ways to reach you |
| Logo wall | Partner or funder logos |
| Pricing | Up to three cards with a price. Works for giving levels |

## Post news

1. Open **News**, then **Add New**.
2. Give it a title, a one or two sentence summary, a photo if you have one, and the story.
3. Preview, then publish.

## Add an event

1. Open **Events**, then **Add New**.
2. Give it a name, the date, the time in words (such as `11 AM–3 PM`), the place, a short summary and the flyer.
3. Pick a **Page layout** (see below). Leaving it empty gives you **Side flyer**.
4. Preview, then publish. It shows at `/events` under **Upcoming events**, soonest first.
5. The day after the event it moves to **Past events** by itself. Come back then to add photos or say how it went.

The three layouts:

| Page layout | What visitors see | Good for |
| --- | --- | --- |
| **Side flyer** | The words on one side, the whole flyer or photo on the other | Most events, especially with a tall flyer |
| **Big date panel** | A tinted panel with the day in large numbers, the flyer hanging below it | An event where the date is the news |
| **Day schedule** | A big name, a bar with when and where, then the day listed hour by hour | A day with several things going on |

For **Day schedule**, add a row under **Schedule** for each part of the day: the time, what happens, and any details. Put each item on its own line to get a bulleted list. The other two layouts don't show the schedule.

Upcoming events get **Get directions** (when a place is filled in) and **Add to calendar** buttons. Write the time like `11 AM–3 PM` or `10 AM`, so the calendar entry has the right hours; anything else is saved as an all-day entry with your words in its notes.

## Add photos to the gallery

1. Open **Gallery**. Pick an album, or press **Add New** to start one, such as "Colorama 2026".
2. Under **Photos**, add a row for each picture. Choose or upload the photo, and add a caption if you like.
3. Describe each photo in its alt text, for people who cannot see it.
4. Publish. It shows at `/gallery`. Albums with a date come first, newest on top.

Ask before you publish a photo of a person. For a child, ask a parent.

## Change the menu

1. Open **Menus** and pick **Primary Navigation** (the header) or a footer column.
2. Add, rename, reorder or remove links.
3. To make a header link a button, like Donate, type `button` in its **CSS classes** field.

## Add a new page

1. **Pages**, then **Add New**.
2. The title sets the address: "Our Board" becomes `/our-board`.
3. Add blocks, then publish. Add it to a menu so people can find it.

## Hold a season

The site changes with the calendar (winter December to February, spring March to May, summer June to August, autumn September to November). To hold one longer, say winter after an early snow:

1. Open **Plugins** in the admin and choose **Seasons**.
2. Set **Force season** to the season you want and save. The site changes right away.
3. Set it back to **Auto** when the calendar should take over again.

## Before launch: replace the sample text

The site starts with stand-in text that begins "Replace this". Work through this list:

- [ ] **Settings**: site name, tagline, logo
- [ ] **Home**: headline, the three programs, the "Why Trinorse exists" paragraph
- [ ] **About**: mission, story, team
- [ ] **Get involved**: what help you need
- [ ] **Donate**: how to give, tax status, how gifts are used. Point the **Give now** button at your giving link
- [ ] **Contact**: your real email address
- [ ] **News**: rewrite or remove the welcome post
- [ ] Add photos. Ask before you publish a photo of a person

## Good habits

- Write as you would speak to a neighbour. Short sentences. Say what you do and who it helps.
- Give every photo a description (alt text) for people who cannot see it.
- Never publish a donor's or client's name, photo or story without their say-so.

## Stuck?

Open an issue on the GitHub repository, or ask whoever looks after the site.
