# Deploy guide

How to put the site on Cloudflare and connect trinorse.org. Do steps 1 to 5 once. After that, merging to `main` deploys by itself.

## What it costs

The site's build is about 5.6 MB compressed. Cloudflare's free Workers plan takes scripts up to 3 MB; the paid plan (5 US dollars a month at the time of writing) takes 10 MB. Plan on the paid plan, and check the current limits and price on [Cloudflare's Workers pricing page](https://developers.cloudflare.com/workers/platform/pricing/) before you start.

## 1. Pick the Cloudflare account

Use an account Trinorse controls, with at least two administrators, so the site does not hang on one person. Turn on the Workers Paid plan.

## 2. Connect GitHub to Cloudflare

1. In Cloudflare, create an API token from the **Edit Cloudflare Workers** template. Add **D1: Edit** to it.
2. In the GitHub repository, go to **Settings › Secrets and variables › Actions** and add two secrets:

| Secret | Value |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | The token from step 1 |
| `CLOUDFLARE_ACCOUNT_ID` | The account's ID, from the Cloudflare dashboard |

Until both are set, the Deploy workflow skips itself with a warning. It does not fail.

## 3. First deploy, by hand

Do the first deploy from your own machine. Wrangler creates the database and the media bucket and writes their IDs into `wrangler.jsonc`.

```bash
pnpm install
```

```bash
pnpm wrangler login
```

```bash
pnpm deploy
```

Commit the changed `wrangler.jsonc` and open a pull request. The site is now at a `workers.dev` address. **Do not run the setup wizard yet.**

## 4. Connect trinorse.org

The domain must be an active zone in the same Cloudflare account. If it is registered elsewhere, add it to Cloudflare and change its nameservers at the registrar first.

Then, in `wrangler.jsonc`, uncomment the `routes` and `vars` blocks at the bottom, merge, and let it deploy.

Do this **before** setup. Editors sign in with passkeys, and a passkey only works on the address it was made on. Setting `EMDASH_SITE_URL` later signs every editor out for good.

## 5. Run setup

1. Open `https://trinorse.org/_emdash/admin`.
2. Follow the wizard. It creates the first administrator. Choose the sample content so the pages and menus exist.
3. Invite a second administrator from **Users** straight away.
4. Replace the sample text: see the checklist in the [editor guide](editor-guide.md).
5. A new site is hidden from search engines until you go live. Do that in **Settings** when the content is ready.

## 6. Check it works

- [ ] A public page loads on `https://trinorse.org`
- [ ] You can sign in to the admin
- [ ] A photo uploads in **Media** and shows on a page
- [ ] `pnpm wrangler tail` shows the scheduled job running each minute

## Day to day

| Event | What happens |
| --- | --- |
| Pull request opened | CI runs the tests and posts screenshots |
| Merge to `main` | CI runs, then the Deploy workflow ships it |
| Need to redeploy | **Actions › Deploy › Run workflow** |
| Need to undo a deploy | Cloudflare dashboard › the Worker › **Deployments** › roll back |

Content is not part of a deploy. Words and photos live in the database and the bucket, and a code deploy leaves them alone.

## Worth doing soon after launch

- **Backups.** D1 keeps 30 days of point-in-time history (Time Travel) on the paid plan. Check that against Cloudflare's D1 docs, and export a copy now and then with `npx emdash export-seed --with-content=all`.
- **Page caching.** EmDash can cache public pages at Cloudflare's edge. It is off for now to keep launch simple. See "Caching" in the [EmDash Cloudflare guide](https://docs.emdashcms.com/deployment/cloudflare/).
- **Visitor numbers.** Turn on Cloudflare Web Analytics for the zone. It is free and sets no cookies.
- **A preview site.** A second Worker with its own database, for trying changes on real hosting. See "Preview environments" in the same EmDash guide.
