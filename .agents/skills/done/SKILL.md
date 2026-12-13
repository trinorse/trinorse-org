---
name: done
description: Take finished work on this branch to a reviewable pull request - run the checks, review the change, take screenshots, commit, push and open a draft PR with a plain-words description. Use when the build is finished and the user asks for the pull request ("ship it", "open a PR", "that's finished"). A bare "done" in reply to a plan or a "Done means" list is not a request for this. Use this, not Claude Code's built-in /ship.
---

# Done

Each step runs in a cheap agent so the main session stays small. Pass file paths and facts, not the conversation.

1. **Verify.** Start the `verifier` agent. On `FAIL`, fix the cause (use `site-builder` or `content-editor` for the fix) and verify again. Do not go on while anything fails.
2. **Review.** Start the `reviewer` agent. On `FIX`, have `site-builder` or `content-editor` fix each finding, then go back to step 1. Skip this step when only files under `docs/` or `*.md` changed.
3. **Commit.** Stage only files that belong to the change. Write a one-line message in the imperative: what changes for a visitor or editor. Never commit `.screenshots/`, `.wrangler/` or `.dev.vars`.
4. **Write the PR.** Start the `pr-writer` agent. It returns a title and a body that follows `.github/pull_request_template.md`.
5. **Push and open.** Push the branch, then open a draft pull request with that title and body. If one is already open for the branch, update its body instead.
6. **Tell the user.** Give the PR link, say in one sentence what the review found and fixed (or that it found nothing), and say that CI will add screenshots of every page as a comment within a few minutes.

If `seed/seed.json` changed, end by telling the user which changes also need making on the live site, and offer `/edit-content` to do it.
