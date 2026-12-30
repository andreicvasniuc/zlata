# Plan: scripts for branch, PR and deploy

**Status:** implemented. Still to do: the first run of `/pr` and the first real deploy with `release.ps1`.

Three PowerShell scripts cover the daily flow, and a small Claude Code skill writes the commit message and PR text. The scripts work without Claude.

```powershell
.\new-branch.ps1 feat/my-change                # 1. update develop, create the branch
# ...work and commit...
.\pr.ps1 -Title "feat: my change"              # 2. check, push, open a PR to develop
.\pr.ps1 -Merge -SkipChecks                    #    squash-merge it and clean up
.\release.ps1                                  # 3. update develop and deploy it
```

## Decisions

| Topic | Decision |
|---|---|
| GitHub access | GitHub CLI (`gh`), so the PR step works with and without Claude |
| Branch script name | `new-branch.ps1`: it says what it does, and fits next to `build.ps1` and `deploy.ps1` |
| Merge type | Squash, with the subject `<title> (#<number>)`, as in the current history |
| Committing | `pr.ps1` never commits. You commit, or the `/pr` skill does |
| Checks | Run locally before the push, because the repo has no GitHub Actions workflows |
| Deploy | Run by hand. `release.ps1` always keeps the `[y/N]` prompt of `deploy.ps1` |
| `deploy.ps1` | Not changed. `release.ps1` calls it |

**Why `release.ps1` is needed:** `deploy.ps1` pushes the *local* `develop` and doesn't compare it with GitHub. On 2026-12-30 the local branch was one commit behind (#76 was missing), so a deploy would have silently left that change out.

## Files

| File | Change |
|---|---|
| `new-branch.ps1` | New |
| `pr.ps1` | New |
| `release.ps1` | New |
| `script/git_helpers.ps1` | New: functions shared by the three scripts |
| `.claude/skills/pr/SKILL.md` | New: the `/pr` skill |
| `.gitignore` | Add `.claude/settings.local.json` (personal Claude settings) |
| `README.md`, `CLAUDE.md` | Document the workflow |

The scripts follow the existing ones: comment-based help, `$ErrorActionPreference = 'Stop'`, `Set-Location $PSScriptRoot`, `==>` progress lines, and a check of `$LASTEXITCODE` after every native command.

## 1. One-time setup

- [x] Install the CLI: `winget install --id GitHub.cli`, then open a new terminal.
- [x] Log in: `gh auth login` (GitHub.com, HTTPS, browser). Use an account with write access to `andreicvasniuc/zlata`.
- [x] Check: `gh auth status` and `gh repo view andreicvasniuc/zlata`.
- [x] Update the local `develop`: `git switch develop`, then `git pull --ff-only`.
- [x] Create the branch for this work: `git switch -c feat/git-workflow-scripts`.

## 2. Shared helpers: `script/git_helpers.ps1`

Loaded with `. "$PSScriptRoot/script/git_helpers.ps1"`.

| Function | What it does |
|---|---|
| `Invoke-Git` | Runs git and throws if the exit code isn't 0 |
| `Assert-CleanTree` | Throws and lists the files if there are uncommitted changes. `-IncludeUntracked` also counts new files |
| `Sync-Develop` | Fetches, switches to `develop` and brings it to the same commit as GitHub |

`Sync-Develop` in detail:

1. `git fetch origin --prune`
2. `git switch develop`
3. Stop if `git rev-list --count origin/develop..develop` is above 0, and list those commits. `--ff-only` alone doesn't catch this: it reports success when local `develop` has commits that aren't on GitHub.
4. `git merge --ff-only origin/develop`

It never resets, stashes or force-pushes.

## 3. `new-branch.ps1`

**Parameter:** `-Name` (required, first position), e.g. `feat/my-change`.

1. Validate the name with `git check-ref-format --branch <name>`.
2. `git fetch origin --prune`, then stop if the branch already exists locally or on `origin`.
3. `Sync-Develop`.
4. `git switch -c <name>`, then print the branch and the commit it starts from.

The new branch isn't pushed; `pr.ps1` does that.

There is no clean-tree check: uncommitted changes and new files come with you to the new branch. If they clash with what is on `develop`, git refuses to switch or to update and nothing is lost.

## 4. `pr.ps1`

| Parameter | Meaning |
|---|---|
| `-Title` | PR title. Default: the existing PR's title, or else the subject of the last commit |
| `-BodyFile` | File with the PR description. Default: a list of the branch's commits |
| `-Merge` | Squash-merge the PR after it is created or found |
| `-SkipChecks` | Skip step 3. Only for a commit that already passed |
| `-Yes` | Don't ask before merging |

### Step 1: preconditions

- `gh` is installed and logged in; if not, print the setup commands.
- The current branch isn't `develop` or `master`, and HEAD isn't detached.
- `Assert-CleanTree -IncludeUntracked`, because a forgotten new file would be missing from the PR.

### Step 2: compare with `develop`

- `git fetch origin --prune`.
- Stop if the branch has no commits of its own.
- Stop if it is behind `origin/develop`, and print: run `git merge origin/develop`, then `.\build.ps1`, and commit the result. The script doesn't do this itself, because `public/build/` is likely to conflict and must be rebuilt rather than merged by hand.

### Step 3: checks

Chosen from `git diff --name-only origin/develop...HEAD`:

| Changed files | Checks |
|---|---|
| `client/` or `public/build/` | `.\build.ps1 -Check`, then `corepack pnpm check` in `client/` |
| Backend (`app/`, `config/`, `db/`, `lib/`, `spec/`, `Gemfile*`) | rspec and rubocop, in Docker |
| `public/build/` only | also rspec: its specs check the build manifest |
| Only docs or scripts | none |

- Order: rubocop first (about 20 seconds, so a style error fails fast), then `build.ps1` (it activates the right Node version), then `pnpm check` on the host and rspec in Docker side by side. Only one rspec runs at a time, because it purges the shared test database.
- Any failure stops the script before the push.
- A passed check is remembered per committed tree in `.git/pr-checks.json`, so a retry after a failure runs only the failed checks. A new commit that changes a file starts over. `-Recheck` ignores the memory.
- If the build is out of date, `public/build/` now holds the new one: commit it and run the script again.
- Playwright isn't included, since it needs running servers, local data and an admin token. Run it by hand for larger UI changes.

### Step 4: push and open the PR

1. `git push -u origin HEAD`
2. Look for an open PR: `gh pr list --head <branch> --base develop --state open --json number,url,title`.
3. If there is one, reuse it, and update the title or description only if they were passed.
4. If not: `gh pr create --base develop --head <branch> --title <title> --body-file <file>`. `--base` is required because the default branch on GitHub is `master`.
5. Print the PR URL. Without `-Merge`, the script ends here.

### Step 5: merge (`-Merge`)

1. Show the PR number, title and commit, and ask `[y/N]` unless `-Yes` is set.
2. Wait up to 30 seconds for GitHub to work out whether the PR can be merged. Stop if there are conflicts.
3. `gh pr merge <number> --squash --subject "<title> (#<number>)" --match-head-commit <sha>`. The last option refuses the merge if someone pushed in the meantime.
4. Confirm with `gh pr view <number> --json state` that the state is `MERGED`. Clean up only after that.
5. `Sync-Develop`, then delete the branch on GitHub (`git push origin --delete <branch>`) and locally (`git branch -D <branch>`). `-D` is needed because git doesn't see squash-merged branches as merged.

## 5. `release.ps1`

**Parameter:** `-App` (default `zlata`), passed on to `deploy.ps1`. There is deliberately no `-Yes`.

1. `Assert-CleanTree`.
2. `Sync-Develop`.
3. Stop unless `develop` and `origin/develop` are the same commit.
4. Show the last five commits.
5. Run `.\deploy.ps1 -Branch develop -App <app>`, which asks for confirmation, pushes and prints the release.

After a deploy, open the site and the admin. If indexes changed, run `heroku run rails db:mongoid:create_indexes -a zlata`.

**Rollback:** `heroku rollback -a zlata`, or the Activity tab in the Heroku dashboard. It restores the previous code but not database changes. Then revert the PR on `develop`, or the next deploy brings the problem back.

## 6. Claude skill: `/pr`

`.claude/skills/pr/SKILL.md`, committed to the repo. `disable-model-invocation: true` means it runs only when you type `/pr`.

What the skill tells Claude to do:

1. Stop on `develop` or `master`, and suggest a name for `new-branch.ps1`.
2. Read the full diff against `origin/develop`. Stop and report if there are bugs, leftover debug code or secrets.
3. If `client/src` changed, run `.\build.ps1` so the build goes into the same commit.
4. Commit with a `feat: ...` or `fix: ...` message. Stage files by name, and ask about any that look unrelated.
5. Write the PR description to a temporary file outside the repo: what changed, why, and how it was tested.
6. Run `.\pr.ps1 -Title ... -BodyFile ... -Merge -Yes` with a 10-minute timeout, so a PR that passes the checks is merged without asking again. If a check fails, report it, and don't use `-SkipChecks` to get past it.
7. Report the PR link and whether it was merged.
8. Never run `release.ps1` or `deploy.ps1`.

## 7. Documentation

- [x] `README.md`: add a "Daily workflow" section with the commands from the top of this plan. In "Deployment", recommend `release.ps1` and keep `deploy.ps1` for deploying another branch or app.
- [x] `CLAUDE.md`: list the scripts under "Commands", and change the deploy note to say that `release.ps1` is the normal way and that the user runs it.

## 8. Order of work and testing

- [x] **Setup** (section 1).
- [x] **Helpers and `new-branch.ps1`.** Test that it stops on: an invalid name, an existing branch, a clashing uncommitted change, and a local-only commit on `develop`. Then create a real branch and delete it.
- [x] **`release.ps1`.** Run it from `develop` and answer `N`: it must sync and show the right commit without deploying. This needs the scripts to be committed or untracked, not modified.
- [x] **`pr.ps1` without `-Merge`.** Test that it stops on `develop`, with an untracked file, and when behind `origin/develop`. Try each row of the checks table on a throwaway branch.
- [x] **`/pr` skill, `.gitignore` and documentation.**
- [ ] **Full run.** Use `/pr` to open and merge the PR for this work. Check the squash commit's title, that both copies of the branch are gone, and that `develop` matches GitHub.
- [ ] **First real deploy** with `release.ps1`, when you're ready.

### Notes from implementation (2026-12-30)

- The stop cases, the checks table, the merge and the cleanup were tested in PowerShell 7 and 5.1 in a throwaway clone, with a local bare repo as `origin` and stand-ins for `gh`, `docker`, `corepack` and `build.ps1`. No branch was created or deleted on GitHub for testing.
- The real `build.ps1 -Check` and `pnpm check` pass. rspec passes too, since #78 fixed 12 failures in `spec/requests/instagram_section_spec.rb`. Rubocop failed on `develop` (852 offenses when counted before #78), which stopped every backend change; the offenses were fixed with `bin/rubocop -a` and it now passes.
- Added: after `build.ps1 -Check`, `pr.ps1` runs `git add --update public/build`. The build rewrites files with other line endings, which git otherwise reports as changes and `-Merge` then refuses to run.
- Added to the backend files of the checks table: `bin/`, `config.ru`, `Rakefile`, `.ruby-version`. rspec runs on any change in `public/build/`.

## Not included

- GitHub Actions and branch protection. They would be the next step if more people start contributing, since local checks can be skipped.
- Merging `develop` into `master`.
- Deleting old branches, such as `feat/seo_improvements` or the Dependabot ones.
