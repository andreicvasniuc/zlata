---
name: review-implementation
description: Review code that implements a plan from docs/ against that plan, given the plan's name and the code as a commit id, all commits from a given one up to the latest, a commit range or the staged changes. Checks completeness, accuracy, security, best practices, edge cases and SOLID design, and suggests improvements. Use when the user asks whether a plan or phase was implemented correctly or fully, e.g. "/review-implementation seo phase 5 7a10bba", "/review-implementation seo from 2aa90fe" or "review the staged changes against the try-on plan". Not for reviewing the plan text itself, or code that has no plan.
argument-hint: <plan name> [phase, section or step] <commit id | from <commit id> | a..b | staged>
---

# Review the implementation of a plan

Request: $ARGUMENTS

## Guardrails

- **Read-only.** Don't edit, stage, stash, commit, check out or push anything, and don't tick boxes in the plan. Offer fixes at the end.
- **Review only the code that was named.** Unstaged and untracked files aren't part of a staged review.
- **Never open or print secrets.** List the changed file names before reading any diff. If `.env`, a key or a credentials file is among them, report that as a critical finding and leave the file out of every diff command. If a secret appears in other code, give its location, not its value.
- **The plan's ticks and the commit message are claims, not evidence.** Something is done when the code shows it.

## 1. Find the plan and the code

**Plan.** Match the name against `docs/*plan*.md`, ignoring case; a partial name is enough. If none or several match, list the candidates and ask. Read the whole plan even for one phase, because decisions, risks and checks often apply to every part. Open the mockups it links to for the parts in scope.

**Code.** Work out what to compare:

| Given | Diff | File content |
| --- | --- | --- |
| `staged` | `git diff --cached` | `git show :<path>` |
| commit id | `git diff <id>^1 <id>` (also right for merges) | `git show <id>:<path>` |
| `from <id>`: that commit up to the latest | `git diff <id>^1 HEAD` | `git show HEAD:<path>` |
| `a..b` | `git diff <a>...<b>` | `git show <b>:<path>` |
| several commits | each commit's diff | the newest of them |

- `from <id>` includes that commit itself. Treat other wordings the same way ("starting from", "since", "<id> until now"). In `a..b`, as in git, `a` is not included. Uncommitted changes are never part of either.
- Nothing given: use the staged changes if there are any. Otherwise show the last commits that look related and ask.
- `staged` with an empty index: say so and stop. Don't switch to unstaged changes.
- A commit id that doesn't exist locally: say so and suggest `git fetch`.

**Several commits** (`from <id>`, `a..b` or a list). Other work often sits between the commits of a plan, so sort them first:

1. For `from <id>`, check that `git merge-base --is-ancestor <id> HEAD` succeeds. If not, the commit is on another branch: say so and stop.
2. List the commits and their files, oldest first: `git log --reverse --first-parent -m --name-status --format='## %h %s' <id>^1..HEAD` (`<a>..<b>` for a range). Without `--first-parent`, a merge pulls in old commits from the other branch. If the start commit isn't in the list, it came in through a merge: say so and ask.
3. Decide for each commit whether it belongs to the plan, from its files and diff, not only its title. Leave unrelated commits out of the review and name them in the report. If a commit is mixed, review only its related files.
4. Review the end result: the combined diff, limited to the files of the related commits. Where an unrelated commit touched the same file, use `git show <commit> -- <path>` to see which lines belong to the plan.
5. A problem that a later commit in the range fixed is not a finding. The exception is a secret: it stays in the history after it is removed, so report it.

**Scope.** With no phase given, work out from the diff which parts of the plan it implements and say so in the report. Don't count parts the change never set out to do as missing; list them as out of scope.

## 2. Read the change

1. List the files with `--name-status`, then read the diff without the build output: `-- . ':(exclude)public/build'`.
2. Read each changed file in full at the reviewed version, not from the working tree, which may differ. Search that version with `git grep <pattern> <id>` or `git grep --cached <pattern>`.
3. Follow the change outward: callers, the matching public and admin models, the Vue component and its server-rendered partial, the existing tests.
4. If the reviewed code ends before `HEAD`, check whether each problem still exists in `HEAD`. If it was fixed later, leave it out or mention it in one line.

## 3. Check the plan point by point

Break the parts in scope into separate requirements: steps, decisions, listed risks and the plan's own checks. Give each one a status with evidence (`file:line`):

- **Done**: the code does it, and does what the plan says
- **Partial**: say what is missing
- **Missing**
- **Different**: done in another way. Say whether that is better, equal or a problem
- **Already there**: done by earlier code. Confirm that it exists
- **User step**: accounts, production, approvals, final texts

If the change also edits the plan file, compare the two versions: a requirement that was reworded or removed to fit the code must be reported.

## 4. Review the dimensions

**Completeness.** Everything from section 3, plus what the plan implies: tests for the new behaviour, all four locales, admin as well as public, docs, existing data that needs filling in or migrating.

**Accuracy.** The logic does what the plan intends, including names, defaults, order, conditions and texts. Tests really prove the behaviour and would fail without the change.

**Security.** Authentication on admin endpoints, strong params, injection into Mongo queries, XSS (`v-html`, `raw`, `html_safe`, JSON inside HTML), upload and URL validation, unpublished data in public responses, personal data in logs or analytics, new dependencies.

**Best practices.** Patterns of the neighbouring code, naming, duplication, error handling, needless queries, accessibility, performance. Also the project rules in `CLAUDE.md`, mainly:
- new fields go in the concern and in the admin strong params
- API responses stay compatible with the old app
- `shell.*.yml` texts equal the app locale files, and the partials mirror the Vue components
- a change in `client/src` has the rebuilt `public/build` in the same commit (with several commits, check each one)
- code, comments, tests and commit messages don't mention the plan or its phases

**Edge cases.** Missing, empty and very long values, a missing translation, old records without the new field, zero or one item, unknown slugs, failed or slow requests, double submits, small screens.

**SOLID design.** Look for classes or components with several unrelated jobs, conditionals that every new type must extend, subclasses or concerns that break what callers expect, props or interfaces wider than their users need, and logic tied to a concrete service that tests can't replace. Report one only when you can name the cost it has here. Don't ask for abstractions with a single use, or against the conventions of Rails or Vue.

## 5. Run the checks

Tests run on the working tree, so they only prove something when it matches the reviewed code. Compare with `git diff --name-only` plus untracked files (staged), or `git diff --name-only <id>` (commits; `<id>` is the last one reviewed).

- If it matches in the files that matter, run the narrowest specs that cover the change; commands are in `CLAUDE.md`. Never run two rspec processes at once.
- If it doesn't, don't switch branches or stash. Skip the run and say that the tests weren't run and why.
- Don't run the frontend build, because it rewrites `public/build`. Check from the file list that the output changed along with the source.

## 6. Confirm each finding

Before you report a problem, try to disprove it: read the code around it, the callers and the tests. Keep it only if you can name the input or situation and the wrong result. If you can't settle it, mark it "unconfirmed" and say what would settle it. Leave out matters of taste and anything rubocop, eslint or vue-tsc already reports. Mark problems that were there before the change as such.

Severity:
- **Critical**: security hole, data loss, broken page or API
- **Major**: a requirement is missing or wrong, or a likely case fails
- **Minor**: unlikely case, weak test, maintainability

## 7. Report

Write it in the chat, in this order:

1. **Verdict**, in one or two sentences: ready, ready after fixes, or not ready, and the main reason. Name the plan, the parts reviewed and the code reviewed. For several commits, give the first and last one, how many were reviewed, and which were left out as unrelated.
2. **Plan coverage**: a table with requirement, status and evidence.
3. **Findings**, most severe first and numbered: severity and dimension, `file:line`, what goes wrong and when, and the fix.
4. **Dimensions**: one line for each of the six with its result. If nothing was found, say what you checked.
5. **Suggested improvements**: optional ideas that aren't defects, at most five, each with its benefit.
6. **Not checked**: tests that didn't run, things only visible in a browser or on production, user steps.

Don't pad the list: no findings is a valid result. Close by asking which findings to fix. Fix them only after the user answers, on a feature branch, and for a staged review leave the fixes unstaged so that the user can tell them apart.
