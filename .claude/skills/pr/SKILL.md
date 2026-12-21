---
name: pr
description: Open or update the GitHub pull request for the current branch, built from the issue named in the branch (`<change-type>/<issue-number>-<issue-title>`), and keep the dev -> main release PR closing every resolved issue. Use when the user runs /pr, says their changes are done and asks to open, create or update a PR, or asks to prepare a release PR from dev to main.
---

# PR workflow

Two modes:

- **`/pr`** (default): open or update the PR for the current feature branch.
- **`/pr release`**: open or update the `dev` -> `main` release PR so it closes
  every issue resolved since the last release.

## Branch and issue conventions

- Branch: `<change-type>/<issue-number>-<issue-title>`, e.g.
  `feature/46-implement-reminders-screen`. A `#` before the number is accepted
  (`feature/#46-...`).
- `<change-type>` comes from the GitHub issue type:

  | Issue type | Prefix |
  |---|---|
  | Feature | `feature` |
  | Bug | `bugfix` |
  | Task | `chore` |

  Older issues have no type. For those, the `bug` label maps to `bugfix` and
  `enhancement` maps to `feature`.
- Feature PRs target **`dev`**. `dev` reaches `main` (the default branch)
  through a release PR.

### Why there are two modes

GitHub only honors closing keywords (`Closes #N`) on PRs that target the
**default branch**. On a PR into `dev`, the keyword creates no link and merging
does not close the issue. The feature PR still carries `Closes #N`: the mention
shows up in the issue's timeline, and it records which issue the PR resolves.
The **release PR** into `main` carries the keywords that actually close issues.
`scripts/release-issues.sh` finds them from merged PR bodies, branch names and
GitHub's own references.

---

## Mode 1: `/pr`

1. **Read the branch and issue.**
   ```sh
   .claude/skills/pr/scripts/branch-issue.sh
   ```
   It prints JSON with `prefix`, `prefixMatchesType` and `issue` (`number`,
   `title`, `state`, `url`, `body`, `issueType`, `labels`, `expectedPrefix`).
   - Exit code 2 means the branch doesn't follow the pattern (for example, you
     are on `dev` or `main`). Stop and tell the user. Never open a PR from
     `dev` or `main` in this mode.
   - If `prefixMatchesType` is false, warn the user (for example: branch says
     `bugfix`, issue type is Feature) but continue.
   - If the issue is `CLOSED`, warn the user and ask whether to continue.

2. **Make sure the work is committed and pushed.**
   - `git status --short`. If there are uncommitted changes, show a short
     summary and propose a commit message in the repo's style. Commit only after
     the user agrees. Never commit secrets (`.env`, credentials).
   - `git fetch origin dev`, then push: `git push -u origin HEAD`.
   - If the branch has no commits beyond `origin/dev`, stop: there is nothing
     to open a PR for.

3. **Check for an existing PR.** Run
   `gh pr view --json number,url,state,baseRefName,body`. If an open PR exists
   for this branch, you will **update** its body in step 6 instead of creating a
   new one. If it targets something other than `dev`, mention that.

4. **Collect the actual changes.**
   - `git log --oneline origin/dev..HEAD`
   - `git diff --stat origin/dev...HEAD`
   - Read the diff itself (`git diff origin/dev...HEAD`, file by file if it is
     large). Describe what changed from the code, not from commit messages
     alone.
   - Use the issue body for the "why".

5. **Write the description** from a template:
   - If the repo has a template, use it. Check `.github/pull_request_template.md`,
     `.github/PULL_REQUEST_TEMPLATE.md`, `docs/pull_request_template.md` and
     `pull_request_template.md` at the root.
   - Otherwise use `.claude/skills/pr/pr-template.md`. (GitHub ships no default
     PR template.)

   Fill it in:
   - **Summary**: one or two sentences tied to the issue.
   - **Related issue**: `Closes #<number>` on its own line (replace
     `{{ISSUE_NUMBER}}` in the bundled template). Keep it even though
     it does not close anything from `dev` (see above).
   - **Changes**: concrete bullets grouped by area, with the why where it is not
     obvious. Name the files or modules that matter.
   - **How to test**: real steps (the route to open, what to click, what to
     expect), plus the test and build commands that were run.
   - **Screenshots**: delete the section unless there are UI changes. Do not
     invent screenshots.
   - **Checklist**: tick only what you verified in this session. For example,
     run `npm test` / `npm run build` / `npm run lint` now if they haven't been
     run on the final code, and report failures instead of ticking.
   - Remove the template's HTML comments.
   - End the body with any PR attribution the session requires.

6. **Create or update the PR.** Write the body to a scratch file and pass it
   with `--body-file`, so it isn't mangled by shell quoting.
   - New: `gh pr create --base dev --head <branch> --title "<issue title>" --body-file <file> --assignee @me`
   - Existing: `gh pr edit <number> --body-file <file>`. Only change the
     title if the user asks.

7. **Report** the PR URL, the linked issue, any warnings (type mismatch,
   closed issue, failing checks), and a reminder that the issue closes when
   the release PR into `main` merges.

---

## Mode 2: `/pr release`

1. **Collect the pending work.**
   ```sh
   .claude/skills/pr/scripts/release-issues.sh        # defaults: main dev
   ```
   It prints `pullRequests` (PRs merged into `dev` that are not in `main` yet,
   each with the `issues` it resolves), `openIssues` and
   `alreadyClosedIssues`. If `dev` has nothing that `main` lacks, stop and say
   so.

2. **Check for an open release PR.** Run
   `gh pr list --base main --head dev --state open --json number,url,body`.

3. **Build the managed block.** Put it between markers, so re-running the skill
   replaces only this block and keeps anything written by hand:
   ```md
   <!-- pr-skill:release:start -->
   ## Included pull requests
   - #179 docs: add architecture guide and create-view skill

   ## Issues closed by this release
   Closes #46
   Closes #52
   <!-- pr-skill:release:end -->
   ```
   - Give every issue its own `Closes #N` line. GitHub needs the keyword before
     each number.
   - List only `openIssues`. If there are none, write "No linked issues".
   - List PRs whose `issues` is empty anyway, and tell the user which ones had
     no issue, since they may want to link one.

4. **Create or update.**
   - New: `gh pr create --base main --head dev --title "Release: dev -> main" --body-file <file>`
   - Existing: replace the text between the markers in the current body, or
     append the block if there are no markers, then
     `gh pr edit <number> --body-file <file>`.

5. **Report** the release PR URL, the issues it will close, and any merged PRs
   without an issue.

## Guardrails

- Never merge a PR, close an issue directly, or force-push.
- Only change the PR for the current branch (mode 1) or the `dev` -> `main` PR
  (mode 2).
- If `gh` is not authenticated (`gh auth status` fails), stop and ask the user
  to run `gh auth login`.
