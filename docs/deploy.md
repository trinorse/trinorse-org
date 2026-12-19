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

Editors sign in with passkeys, and a passkey only works on the address it was made on. That address is `EMDASH_SITE_URL` in `wrangler.jsonc`. Change it and every existing passkey stops working, on the old address as well as the new.

EmDash has a way across, but it only works for someone who is **already signed in** when the change deploys:

1. Before the change merges, every editor signs in to the admin on the old address and leaves that browser open.
2. Merge the change and let it deploy. Keep the old hostname in `routes` so the old address still loads.
3. Each editor reloads the admin on the old address and opens **Settings**. A banner there says the site has a new address and offers a button to continue on it. The button makes a one-time sign-in link that lasts five minutes and opens **Settings › Security** on the new address, ready to add a passkey.
4. Each editor adds a passkey there. From then on they sign in on the new address.

An editor who was not signed in at step 1 is locked out. An administrator who made it across can invite them again from **Users**. If nobody made it across, revert the change: the old passkeys work again as soon as the revert deploys.

To add a hostname without moving sign-in, add it to `routes` and leave `EMDASH_SITE_URL` alone.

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
