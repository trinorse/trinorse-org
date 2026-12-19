# Deploy guide

How the site runs on Cloudflare, how changes reach it, and what to do if the address ever changes.

## Where things stand

| Thing | State |
| --- | --- |
| Cloudflare account | Tri Norse. Its ID is in `wrangler.jsonc` |
| Site address | `https://www.trinorse.org` |
| Bare `trinorse.org` | Redirects to www through a Cloudflare redirect rule (set in the dashboard, not in this repo) |
| `beta.trinorse.org` | Still attached. It shows the same site; its pages name www as the real address, so search engines count one copy |
| Database (D1) | `trinorse-org` |
| Session store (KV) | `trinorse-org-session` |
| Photo storage (R2) | `trinorse-org-media` |
| Deploys | GitHub Actions, on every merge to `main` |

The free Workers plan is enough to start. Check [Cloudflare's Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) if traffic grows.

## How a deploy works

Merge to `main`. CI runs the tests; when they pass, the Deploy workflow ships the site. To deploy without a merge: **Actions › Deploy › Run workflow**.

The workflow signs in to Cloudflare with the `CLOUDFLARE_API_TOKEN` repository secret. If deploys start failing with "No access", the token has expired or lost a permission. It needs:

| Scope | Permission | Level |
| --- | --- | --- |
| Account (Tri Norse) | Workers Scripts | Edit |
| Account (Tri Norse) | Workers KV Storage | Edit |
| Account (Tri Norse) | Workers R2 Storage | Edit |
| Account (Tri Norse) | D1 | Edit |
| Account (Tri Norse) | Account Settings | Read |
| Zone (trinorse.org) | Workers Routes | Edit |

Never paste the token into chat, an issue or a file.

## Changing the address

Editors sign in with passkeys, and a passkey only works on the address it was made on. Each address in `routes` checks passkeys against its own name, so a passkey made on `beta.trinorse.org` signs in on beta and one made on `www.trinorse.org` signs in on www.

Two settings name the main address, and neither touches sign-in:

| Setting | Where | What it does |
| --- | --- | --- |
| `CANONICAL_ORIGIN` | `wrangler.jsonc` | The address pages name as their own for search engines |
| **Site URL** | Admin, **Settings › General** | The address in the sitemap and in links EmDash sends out |

Never set `EMDASH_SITE_URL`. It forces one name on every address, and every passkey made on another address stops working at once. That locked the first administrator out in December 2026.

To move an editor from an old address to a new one:

1. Add the new hostname to `routes` and deploy. Keep the old one.
2. An administrator signs in on the old address, opens **Settings › General**, and uses **Change domain** to set the Site URL to the new address.
3. Each editor signs in on the old address and opens **Settings › General**. A banner offers **Continue on** the new address. It makes a one-time sign-in link that lasts five minutes and opens **Settings › Security** there, ready to add a passkey.
4. Each editor adds a passkey there. From then on they sign in on the new address.
5. Once every editor has a passkey on the new address, the old hostname can leave `routes`.

## Email

The site sends sign-in links and invites through Cloudflare Email Sending, from `noreply@mail.trinorse.org`.

| Part | Where |
| --- | --- |
| Sending domain `mail.trinorse.org` | Cloudflare, **Compute › Email Service › Email Sending** |
| `EMAIL` binding | `wrangler.jsonc`, under `send_email` |
| The plugin that hands mail to Cloudflare | `astro.config.mjs`, `cloudflareEmail(...)` |

Cloudflare's records all sit under `mail.trinorse.org` (`cf-bounce.mail`, `cf-bounce._domainkey.mail`, `_dmarc.mail`). The bare `trinorse.org` keeps its Google Workspace records. Do not move sending to the bare domain.

On the free Workers plan the site can only send to addresses verified in the Cloudflare account, under **Email Service › Email Routing › Destination addresses**. Each editor who wants email sign-in needs their address verified there. The Workers Paid plan lifts that limit.

In local development no mail leaves the machine: the binding only writes each message to the log.

## Visitor counts

The public pages send page views and page leaves to PostHog (project "Tri Norse", US cloud). The admin at `/_emdash/admin` sends nothing.

| Part | Where |
| --- | --- |
| The key and host | `wrangler.jsonc`, `POSTHOG_KEY` and `POSTHOG_HOST` under `vars` |
| The code that sends | `src/layouts/Base.astro` |
| The numbers | PostHog, **Web analytics** |

The site sets no cookies and stores nothing in the browser for this, so it needs no consent banner. That only works while **Cookieless server hash mode** is on in the PostHog project settings; with it off, PostHog drops every event. Clicks and session recordings are off.

Local development and the browser tests send nothing. To switch counting off on the live site, remove `POSTHOG_KEY` and deploy.

## Day to day

| Event | What happens |
| --- | --- |
| Pull request opened | CI runs the tests and posts screenshots |
| Merge to `main` | CI runs, then the Deploy workflow ships it |
| Need to redeploy | **Actions › Deploy › Run workflow** |
| Need to undo a deploy | Cloudflare dashboard › the Worker › **Deployments** › roll back |

Content is not part of a deploy. Words and photos live in the database and the bucket, and a code deploy leaves them alone.

## Worth doing soon after launch

- **Backups.** Export a copy now and then with `npx emdash export-seed --with-content=all`, and read Cloudflare's D1 docs on Time Travel for point-in-time restore.
- **Page caching.** EmDash can cache public pages at Cloudflare's edge. It is off for now to keep launch simple. See "Caching" in the [EmDash Cloudflare guide](https://docs.emdashcms.com/deployment/cloudflare/).
- **Visitor numbers.** Turn on Cloudflare Web Analytics for the zone.
- **A test site.** A second Worker with its own database, for trying changes on real hosting. See "Preview environments" in the same EmDash guide.
