---
name: pr
description: Commit the current branch, write the PR text, and open and squash-merge a pull request to develop with pr.ps1.
disable-model-invocation: true
---

# Open and merge a pull request to develop

`pr.ps1` does the checks, the push, the pull request and the merge. Your part is to review the change, commit it and write the text. Typing `/pr` is the approval to merge, so don't ask again.

1. **Branch.** If the current branch is `develop` or `master`, stop and suggest a branch name for `.\new-branch.ps1 <name>`.
2. **Review.** Run `git fetch origin`, then read the whole change against `origin/develop`: committed, uncommitted and untracked files. If you find bugs, leftover debug code or secrets, report them and stop: nothing is merged until the user has decided.
3. **Build.** If anything under `client/src` changed, run `.\build.ps1`, so that `public/build/` goes into the same commit.
4. **Commit.** Use a `feat: ...` or `fix: ...` message, with no `Co-authored-by` trailer (not for Copilot or anyone else). Stage files by name, and ask about any file that looks unrelated. The one exception is the build output: stage it whole with `git add -A public/build`, which also clears files the build only rewrote with other line endings. Skip this step if there is nothing to commit.
5. **Description.** Write it to a temporary file outside the repo: what changed, why, and how it was tested. Only list tests that actually ran.
6. **Open and merge.** Run `.\pr.ps1 -Title "<title>" -BodyFile <file> -Merge -Yes` with a 10-minute timeout. It merges only if the checks pass, then deletes the branch locally and on GitHub and leaves you on an updated `develop`. It keeps a copy that has commits which were not merged, so don't delete that by hand. If a check fails, report it with its output. Do not use `-SkipChecks` to get past it.
7. **Report.** Give the pull request link and say whether it was merged and the branch deleted. If the script stopped part-way, say at which step and what is left.
8. **Never** run `release.ps1` or `deploy.ps1`. Deploying is done by the user.
