#!/usr/bin/env bash
# Publishes PR screenshots to the `pr-screenshots` branch and keeps one comment
# on the pull request up to date with them.
#
# Usage: PR=12 SHA=<head sha> GH_TOKEN=... scripts/post-screenshots.sh <dir of PNGs>
#
# Pictures live on their own orphan branch so they never bloat `main`. Each
# push gets its own folder, so older comments keep their pictures.
set -euo pipefail

SHOTS=$(realpath "${1:?directory of screenshots}")
: "${PR:?pull request number}" "${SHA:?head commit sha}" "${GITHUB_REPOSITORY:?owner/repo}"
BRANCH=pr-screenshots
DIR="pr-$PR/${SHA:0:7}"
RAW="https://raw.githubusercontent.com/$GITHUB_REPOSITORY/$BRANCH/$DIR"
MARK="<!-- pr-screenshots -->"

work=$(mktemp -d)
git worktree add --detach "$work" >/dev/null
cd "$work"
if git fetch --depth 1 origin "$BRANCH" 2>/dev/null; then
	git checkout -B "$BRANCH" FETCH_HEAD >/dev/null
else
	git checkout --orphan "$BRANCH" >/dev/null
	git rm -rfq . || true
fi
mkdir -p "$DIR"
cp "$SHOTS"/*.png "$DIR/"
git add "$DIR"
git -c user.name="github-actions[bot]" \
	-c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
	commit -qm "Screenshots for PR #$PR at ${SHA:0:7}"
git push -q origin "$BRANCH"

body=$(mktemp)
{
	echo "$MARK"
	echo "## 📸 How the site looks with this change"
	echo
	echo "Taken from commit \`${SHA:0:7}\` with the sample content."
	echo
	echo "| Home on a computer | Home on a phone |"
	echo "|---|---|"
	echo "| <img src=\"$RAW/home-desktop.png\" width=\"520\" alt=\"Home page, desktop\"> | <img src=\"$RAW/home-mobile.png\" width=\"220\" alt=\"Home page, phone\"> |"
	echo
	echo "<details><summary>Every other page</summary>"
	echo
	for file in "$DIR"/*-desktop.png; do
		name=$(basename "$file" -desktop.png)
		[ "$name" = home ] && continue
		echo "### $name"
		echo
		echo "<img src=\"$RAW/$name-desktop.png\" width=\"520\" alt=\"$name, desktop\"> <img src=\"$RAW/$name-mobile.png\" width=\"220\" alt=\"$name, phone\">"
		echo
	done
	echo "</details>"
} >"$body"

existing=$(gh api "repos/$GITHUB_REPOSITORY/issues/$PR/comments?per_page=100" \
	--jq "[.[] | select(.body | startswith(\"$MARK\"))][0].id // empty")
if [ -n "$existing" ]; then
	gh api -X PATCH "repos/$GITHUB_REPOSITORY/issues/comments/$existing" -F body=@"$body" >/dev/null
else
	gh api -X POST "repos/$GITHUB_REPOSITORY/issues/$PR/comments" -F body=@"$body" >/dev/null
fi
echo "Posted screenshots from $RAW"
