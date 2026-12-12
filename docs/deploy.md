# Deploy guide

How the site gets onto Cloudflare, and how to move it to trinorse.org on launch day.

## Where things stand

| Thing | State |
| --- | --- |
| Cloudflare account | Tri Norse. Its ID is in `wrangler.jsonc` |
| Database (D1) | Created: `trinorse-org` |
| Session store (KV) | Created: `trinorse-org-session` |
| Photo storage (R2) | **Not yet.** R2 must be switched on (step 1) |
| Address | `beta.trinorse.org`, so the current trinorse.org site stays up while content is written |
| Deploys | GitHub Actions, on every merge to `main`, once the token is in place (step 2) |

The free Workers plan is enough to start. Check [Cloudflare's Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) if traffic grows.

## 1. Switch on R2

In the Cloudflare dashboard, open **Storage & databases › R2** and enable it. Cloudflare asks for a payment card; the first 10 GB a month are free at the time of writing. The first deploy then creates the `trinorse-org-media` bucket.

## 2. Give GitHub a Cloudflare token

1. In Cloudflare, go to **Manage account › Account API tokens › Create token** and start from the **Edit Cloudflare Workers** template.
2. Add **Account › D1 › Edit** to it. Limit it to the Tri Norse account and the trinorse.org zone.
3. In the GitHub repository, go to **Settings › Secrets and variables › Actions › New repository secret**. Name it `CLOUDFLARE_API_TOKEN` and paste the token.

Never paste the token into chat, an issue or a file. Until the secret is set, the Deploy workflow skips itself with a warning; it does not fail.

## 3. Deploy

Merge to `main`. CI runs the tests; when they pass, the Deploy workflow ships the site. To deploy without a merge: **Actions › Deploy › Run workflow**.

## 4. Run setup

1. Open `https://beta.trinorse.org/_emdash/admin`.
2. Follow the wizard. It creates the first administrator. Choose the sample content so the pages and menus exist.
3. Invite a second administrator from **Users** straight away.
4. Replace the sample text: see the checklist in the [editor guide](editor-guide.md).

A new site is hidden from search engines until you go live in **Settings**.

## 5. Check it works

- [ ] A public page loads on `https://beta.trinorse.org`
- [ ] You can sign in to the admin
- [ ] A photo uploads in **Media** and shows on a page

## Launch day: move to trinorse.org

Today trinorse.org points at Squarespace: four `A` records on the bare domain and a `www` record. Mail, calendar and the other Google records are separate and must not be touched.

Plan the move for a quiet hour, with every editor told.

1. **Sign-in will break, on purpose.** A passkey only works on the address it was made on. When the address changes from beta.trinorse.org to trinorse.org, every editor's passkey stops working. Before launch day, give editors a second way in that does not depend on the address. Ask the `emdash-docs` MCP server or read the EmDash authentication docs for the current options (OAuth sign-in, magic links by email, Cloudflare Access), set one up, and test it on beta.
2. In `wrangler.jsonc`, change `routes` to `trinorse.org` and `www.trinorse.org`, and `EMDASH_SITE_URL` to `https://trinorse.org`.
3. In Cloudflare DNS, delete the four Squarespace `A` records for `trinorse.org` and the `www` record. Cloudflare will not attach a custom domain while a record for that name exists.
4. Merge the change and let it deploy. The site is down between steps 3 and 4, so do them back to back.
5. Sign in on the new address, have each editor make a new passkey, and go live in **Settings**.
6. Cancel Squarespace only after a week of the new site running well.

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
