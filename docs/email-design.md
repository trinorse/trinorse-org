# Tri Norse email design

How Tri Norse email should look, whatever tool sends it. This page does not pick a tool. It says what to carry into any tool, and what to do when a tool cannot do something.

The colours and fonts come from `docs/design-system.md`. Read "Core and seasons" there first.

![The email template in winter, spring, summer and autumn](images/email-seasons.png)

## The one idea

An email is the website's two layers, made smaller.

- **Core, the same in every email:** the shield and the name at the top, navy text, one red button, a navy footer.
- **Season, changed four times a year:** the strip at the very top, the colour behind the email, the panel tint, the small label, and the photo.

A reader should know the sender before reading a word, in any month.

## The parts, top to bottom

| Part | What it is | Colour | Changes with season |
| --- | --- | --- | --- |
| Strip | A thin bar across the top | The season's accent | Yes |
| Header | Shield, then "TRI NORSE" | Navy `#172741` on paper `#fffdf8` | No |
| Photo | The park, this season. 1200 by 600 pixels | | Yes |
| Label | Two words above the headline: "Ski season", "Work day" | The season's accent | Yes |
| Headline | Short, in capitals | Navy `#172741` | No |
| Message | Two or three short paragraphs | Navy `#172741` on paper `#fffdf8` | No |
| Button | The one thing to do | Shield red `#b3291d`, text `#fdf9ee` | No |
| Panel | One extra item. Leave it out if not needed | The season's panel colour | Yes |
| Footer | Full name, mailing address, unsubscribe link | Cream `#f5f0e3` on navy `#172741` | No |
| Behind it all | The page the email sits on | The season's page colour | Yes |

The shield sits on paper, never on navy: its navy outline would vanish.

## Season values

| Season | Months | Page | Panel | Accent |
| --- | --- | --- | --- | --- |
| Winter | Dec to Feb | `#f3f5f4` | `#e3e9ec` | `#2c6682` |
| Spring | Mar to May | `#f6f4e4` | `#e8ecd4` | `#3d7335` |
| Summer | Jun to Aug | `#f7f2e5` | `#ece4d0` | `#2f5132` |
| Autumn | Sep to Nov | `#f7f2e5` | `#ece4d0` | `#9a4a12` |

Change the email's season on the day the website changes. If snow comes early and the website is forced to winter, the email follows.

## Three kinds of tool

Every mail tool falls into one of three kinds. The design holds in all three; only the amount of control differs.

| Kind | What it lets you do | What to carry in |
| --- | --- | --- |
| **1. Takes custom HTML** | Paste a whole email | The template: `docs/email/tri-norse-email.html`. Everything on this page comes with it |
| **2. Drag-and-drop builder** | Set brand colours, upload a logo, stack blocks | The recipe below |
| **3. Plain email** (a personal inbox, a system receipt) | Text and maybe a signature | The plain rules below |

### Kind 1: paste the template

`docs/email/tri-norse-email.html` is built the old, safe way (tables, colours written on every part), so it holds in Outlook, Gmail and Apple Mail. To use it:

1. Paste the whole file into the tool's custom HTML editor.
2. Find and replace the three season colours. The table is at the top of the file.
3. Replace every line that starts "Replace this".
4. Upload the photo to the tool and put its address in place of `PHOTO-ADDRESS`.
5. Put the tool's own unsubscribe tag in place of `UNSUBSCRIBE-ADDRESS`.
6. Send a test to yourself. Read it on a phone.

### Kind 2: the builder recipe

Set these once in the tool's brand or style settings:

| Setting | Value |
| --- | --- |
| Logo | `tri-norse-shield.png` from `public/brand/` |
| Background (outer) | The season's page colour |
| Content background | Paper `#fffdf8` |
| Text | Navy `#172741` |
| Link | Shield red `#b3291d` |
| Button | Shield red `#b3291d`, text `#fdf9ee`, fully rounded |
| Headline font | Oswald if offered. If not: the tool's narrowest bold sans, in capitals |
| Text font | Inter if offered. If not: Arial or Helvetica |

Then build one email from these blocks, in this order, and **save it as a template**: divider or spacer in the accent colour, logo with the name, image, text, button, a tinted section, footer on navy.

Make four saved copies, one per season. Then nobody has to remember hex values in March.

If the tool cannot do something:

| The tool cannot | Do this |
| --- | --- |
| Colour the outer background | Leave it white. Keep the strip and the label in the season's accent |
| Make a navy footer | Use the default footer. Put a navy divider above it |
| Round the button | A square red button is fine |
| Offer Oswald | Use bold capitals in the tool's own sans. Do not make the headline a picture |
| Tint a section | Drop the panel. Put the extra item as a plain paragraph |

### Kind 3: plain email

- No colours, no pictures. Short lines. The link written out in full.
- Sign off with the name and the full name of the park.
- A signature may use the shield at 44 pixels high and nothing else.

## Rules that hold in any tool

- **One red button.** Other links are underlined red text.
- **One photo, of the real park, of this season.** No stock photos.
- **Headline in real text, never baked into a picture.** Many readers have pictures off, and screen readers cannot read a picture.
- **Every picture has a description** (the "alt text" box).
- **600 pixels wide, one column.** It reads the same on a phone.
- **Text is 16 pixels or larger.** Small print 13.
- **Do not use ember orange `#e88c27` or lodge wood `#b7804d` for text.** They are too pale to read.
- **Subject line:** plain words, under about 50 characters, no capitals for shouting.
- **The footer carries a mailing address and an unsubscribe link.** US law asks for both in bulk email. [Likely] Check with whoever handles Tri Norse's legal questions.

## What you cannot control

Be ready for these. None is a reason to redesign.

| What happens | Where | What the design does about it |
| --- | --- | --- |
| Oswald does not load | Gmail and Outlook; Apple Mail shows it [Likely] | The headline falls back to a narrow or plain bold sans, still in capitals |
| Round corners go square | Outlook on Windows [Likely] | The button is still red and still reads |
| Colours flip in dark mode | Varies by app | Navy on paper flips to light on dark and stays readable. The shield has its own red fill, so it survives |
| Pictures are blocked | Many apps, until the reader allows them | The headline and button are text, so the email still works |

The three [Likely] tags are from general knowledge of mail apps, not a test of this template in each one. A test send to a Gmail, an Outlook and an iPhone inbox settles them.

## Kinds of email

All four use the same parts. Only the label, photo and button change.

| Email | Label | Button | Panel |
| --- | --- | --- | --- |
| Newsletter | The season: "Winter news" | "Read the news" | One more story |
| Event | The date | "See the details" | Where to park, what to bring |
| Appeal | "Support the park" | "Donate" | What a gift pays for. Real figures only |
| Thank you | "Thank you" | None | What happens next |

## Before you send

1. Season colours match the website today.
2. One red button, and it goes to the right page.
3. The photo is the park, this season, with a description.
4. No "Replace this" lines left.
5. A test send read on a phone.
