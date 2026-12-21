#!/usr/bin/env bash
# Parse a `<change-type>/<issue-number>-<issue-title>` branch name and fetch the
# GitHub issue it points to. Prints one JSON object on stdout.
#
# Usage: branch-issue.sh [branch]   (defaults to the current branch)
#
# Exit codes: 0 ok, 2 branch name does not match the pattern, other = gh error.
set -euo pipefail

branch="${1:-$(git rev-parse --abbrev-ref HEAD)}"

# The issue number may be written with or without a leading '#'
# (e.g. feature/46-foo or feature/#46-foo).
if [[ ! "$branch" =~ ^([a-z][a-z0-9-]*)/#?([0-9]+)-(.+)$ ]]; then
  echo "error: branch '$branch' does not match <change-type>/<issue-number>-<issue-title>" >&2
  exit 2
fi

prefix="${BASH_REMATCH[1]}"
number="${BASH_REMATCH[2]}"
slug="${BASH_REMATCH[3]}"

repo="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
owner="${repo%/*}"
name="${repo#*/}"

issue_json="$(
  gh api graphql \
    -F owner="$owner" -F name="$name" -F number="$number" \
    -f query='
      query($owner: String!, $name: String!, $number: Int!) {
        repository(owner: $owner, name: $name) {
          issue(number: $number) {
            number title state url body
            issueType { name }
            labels(first: 20) { nodes { name } }
          }
        }
      }' \
    --jq '
      .data.repository.issue as $i
      | ($i.issueType.name // null) as $type
      | ($i.labels.nodes | map(.name)) as $labels
      | {
          number: $i.number,
          title: $i.title,
          state: $i.state,
          url: $i.url,
          body: $i.body,
          issueType: $type,
          labels: $labels,
          # Issue type wins; old issues without a type fall back to labels.
          expectedPrefix: (
            if   $type == "Feature" then "feature"
            elif $type == "Bug"     then "bugfix"
            elif $type == "Task"    then "chore"
            elif ($labels | index("bug"))         then "bugfix"
            elif ($labels | index("enhancement")) then "feature"
            else null end
          )
        }'
)"

jq -n \
  --arg branch "$branch" --arg prefix "$prefix" --arg slug "$slug" \
  --arg repo "$repo" --argjson issue "$issue_json" \
  '{
     repo: $repo,
     branch: $branch,
     prefix: $prefix,
     slug: $slug,
     prefixMatchesType: ($issue.expectedPrefix == null or $issue.expectedPrefix == $prefix),
     issue: $issue
   }'
