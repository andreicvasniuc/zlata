---
name: pr
description: Commit the current branch, write the PR text, and open (then, if confirmed, merge) a pull request to develop with pr.ps1.
disable-model-invocation: true
---

# Open a pull request to develop

`pr.ps1` does the checks, the push and the pull request. Your part is to review the change, commit it and write the text.

1. **Branch.** If the current branch is `develop` or `master`, stop and suggest a branch name for `.\new-branch.ps1 <name>`.
2. **Review.** Run `git fetch origin`, then read the whole change against `origin/develop`: committed, uncommitted and untracked files. Report bugs, leftover debug code and secrets before going on.
3. **Build.** If anything under `client/src` changed, run `.\build.ps1`, so that `public/build/` goes into the same commit.
4. **Commit.** Use a `feat: ...` or `fix: ...` message. Stage files by name, and ask about any file that looks unrelated. The one exception is the build output: stage it whole with `git add -A public/build`, which also clears files the build only rewrote with other line endings. Skip this step if there is nothing to commit.
5. **Description.** Write it to a temporary file outside the repo: what changed, why, and how it was tested. Only list tests that actually ran.
6. **Open the pull request.** Run `.\pr.ps1 -Title "<title>" -BodyFile <file>` with a 10-minute timeout. If a check fails, report it with its output. Do not use `-SkipChecks` to get past it.
7. **Merge.** Show the pull request link and ask whether to merge. Only after a yes, and only if `git rev-parse HEAD` is still the commit that `pr.ps1` reported as passing the checks, run `.\pr.ps1 -Merge -SkipChecks -Yes`.
8. **Never** run `release.ps1` or `deploy.ps1`. Deploying is done by the user.
