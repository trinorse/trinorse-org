---
name: deploy-cloudflare
description: Deploy the Trinorse site to Cloudflare Workers, set up the Cloudflare account for the first time, connect the trinorse.org domain, or work out why a deploy failed. Use for anything about going live, hosting, domains, D1, R2 or wrangler.
---

# Deploy to Cloudflare

`docs/deploy.md` is the runbook. Read it first and follow it; this file only adds what an agent needs.

## Normal deploys

Merging to `main` deploys by itself: `.github/workflows/deploy.yml` runs after CI passes. Do not run `wrangler deploy` by hand for routine changes.

## Before any manual deploy

1. Start the `verifier` agent. Stop on `FAIL`.
2. `pnpm build && pnpm exec wrangler deploy --dry-run`. Check the bindings list shows `DB`, `MEDIA`, `EMDASH_ROOMS`, `SESSION`, `IMAGES` and `ASSETS`.
3. Ask the user to confirm the target account before the real deploy. A deploy is public.

## Rules

- Never put a secret in `wrangler.jsonc`, a workflow file or the chat. Use `wrangler secret put <NAME>`, or a GitHub Actions secret.
- Do not set or change `EMDASH_SITE_URL` on a site that is already set up without the user's say-so: every editor's passkey stops working.
- Do not delete or recreate the D1 database or R2 bucket. They hold the live content and photos.
- For Cloudflare product facts (limits, prices, flags), look them up in the Cloudflare docs; do not answer from memory.

## When a deploy fails

Read the failed step's log first (`gh api repos/{owner}/{repo}/actions/runs/{id}/jobs`). The usual causes, in order:

| Sign | Cause | Fix |
| --- | --- | --- |
| Warning "Not deployed. Add the CLOUDFLARE_API_TOKEN…" | Secrets not set | `docs/deploy.md` step 2 |
| Authentication error | Token expired or lacks a permission | New token with the permissions in step 2 |
| R2 error, or "enable R2" | R2 is not switched on for the account | Step 1 |
| Custom domain error | A DNS record already exists for that hostname | Remove the old record first; see "Launch day" |
| Site returns 503 after an EmDash upgrade | A large migration is waiting | `npx emdash migrate` (see the `emdash-cli` skill) |
