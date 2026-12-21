#!/usr/bin/env bash
# List the PRs merged into the integration branch (dev) that are not in the
# release branch (main) yet, and the issues they resolve. Prints one JSON
# object on stdout.
#
# Usage: release-issues.sh [release-branch=main] [integration-branch=dev]
#
# Why this exists: GitHub only honors closing keywords ("Closes #N") on PRs that
# target the default branch. Feature PRs target dev, so their keywords do
# nothing; the dev -> main release PR must carry them instead.
#
# Issues are found three ways and merged: closing keywords in each PR body, the
# issue number in its branch name, and GitHub's closingIssuesReferences.
set -euo pipefail

release="${1:-main}"
integration="${2:-dev}"

git fetch --quiet origin "$release" "$integration"

# Commits on dev that main does not have yet.
pending_shas="$(git rev-list "origin/$release..origin/$integration" | jq -R . | jq -s .)"

prs="$(
  gh pr list --base "$integration" --state merged --limit 200 \
    --json number,title,url,headRefName,body,mergeCommit,closingIssuesReferences
)"

pending_prs="$(
  jq --argjson shas "$pending_shas" '
    [ .[]
      | select(.mergeCommit.oid as $oid | $shas | index($oid))
      | {
          number, title, url, headRefName,
          issues: (
            [ (.body // "")
                | scan("(?i)\\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\\s*:?\\s+#([0-9]+)")
                | .[0] | tonumber ]
            + [ .headRefName
                | capture("^[a-z][a-z0-9-]*/#?(?<n>[0-9]+)-")? | .n | tonumber ]
            + [ .closingIssuesReferences[]?.number ]
            | unique
          )
        }
    ]' <<<"$prs"
)"

issue_numbers="$(jq -r '[.[].issues[]] | unique | .[]' <<<"$pending_prs")"

issues="[]"
for number in $issue_numbers; do
  # Skip numbers that are not issues (e.g. a PR number) or not accessible.
  if info="$(gh issue view "$number" --json number,title,state,url 2>/dev/null)"; then
    issues="$(jq --argjson i "$info" '. + [$i]' <<<"$issues")"
  fi
done

jq -n \
  --arg release "$release" --arg integration "$integration" \
  --argjson prs "$pending_prs" --argjson issues "$issues" \
  '{
     release: $release,
     integration: $integration,
     pullRequests: $prs,
     openIssues: [ $issues[] | select(.state == "OPEN") ],
     alreadyClosedIssues: [ $issues[] | select(.state != "OPEN") ]
   }'
