---
name: implement-plan
description: Implement a plan from docs/, or one part of it (a phase, section or step), given the plan's name. Use when the user asks to implement, continue or finish a named plan or phase, e.g. "/implement-plan seo phase 2" or "implement the try-on plan". Not for writing or reviewing plans.
argument-hint: <plan name> [phase, section or step]
---

# Implement a plan

Request: $ARGUMENTS

## Guardrails

These apply to you and to every agent you delegate to.

- **Never edit on `main`, `master`, `develop` or `staging`.** Work on a feature branch.
- **No secrets in code or logs.** Refer to a secret by its environment variable name. Don't print its value, and don't read `.env`.
- **Never mention the plan in the changes.** No plan name, file name, or phase, section or step number in code, comments, test names, UI text, docs, branch names, commit messages or PR text. Explain the reason itself: "Search engines need the text without JavaScript", not "Phase 2".
- **Commit or push only when the user asks.** Finishing a step is not a request to commit.
- **Ask everything up front**, in one batch, before the first edit.
- **Stop and ask when blocked.** Don't guess or work around it.
- **Never deploy, change production data or change external services** (Heroku, Atlas, DNS, Google). List those steps for the user.

## 1. Load and review the plan

1. Find the plan among `docs/*plan*.md`, ignoring case; a partial name is enough. If no plan or several plans match, or no name was given, list the candidates and ask.
2. Read the whole plan even when only a part was requested: decisions, risks, order and checks often apply to every part. Open the mockups and other files it links to.
3. Set the scope. With no part named, it is everything not done yet. Items marked as done are out of scope, but check in the code that the ones you build on really exist.
4. Compare the plan with the current code, because plans go out of date. Read the files it names and look for:
   - files, fields, routes or behaviour that changed since it was written
   - contradictions, gaps, and choices left open
   - earlier parts this one needs that aren't done
   - conflicts with `CLAUDE.md`, such as API compatibility or data in all four locales
   - missing error cases, tests or security checks
   - steps only the user can do: accounts, production, approvals, final texts
5. Check `git status` and the current branch. Note uncommitted changes, and whether the branch fits this work.

Don't edit anything in this step.

## 2. Ask all questions

Collect every question from the review and ask them together. Put your recommendation first in each one, and say what it affects.

- Ask only what the plan, the code and sensible defaults can't answer. State the defaults you chose instead of asking about them.
- `AskUserQuestion` takes at most four questions. If you have more, write them all as one numbered list in a message and wait for the answers.
- Include problems you found in the plan, with the fix you suggest.
- If the scope covers several parts that the plan releases separately, ask whether to do only the first one now.
- If there are uncommitted changes, or the feature branch looks meant for other work, ask how to handle that.

If nothing is open, say so in one line and continue.

## 3. Get on a feature branch

On a protected branch, run `.\new-branch.ps1 feat/<what-changes>` (or `fix/...`). It updates `develop` and brings uncommitted changes along. If it fails, stop and report; don't create the branch another way. On a feature branch that fits, stay there.

Check the branch again right before the first edit.

## 4. Build the task list

Create a task list with small steps in dependency order, usually model and API, then public site, then admin. Each step has a result you can check and includes its own tests. End with the full verification. Keep the list up to date as you work.

## 5. Implement step by step

For each step: make the change, verify it, mark it done, go on. Don't start a step while the previous one is failing. Follow the patterns in the neighbouring code, and stay in scope: report unrelated problems instead of fixing them.

**Delegating.** Give a step to an agent when it is self-contained and big enough to be worth a briefing. Do small or tightly coupled steps yourself.

- The agent knows only what you write. Give it the goal, the files, the decisions and answers that matter, the pattern to follow, how to verify, and the guardrails above.
- Tell it to report open questions back to you instead of guessing, and not to commit, switch branches or run `build.ps1`.
- Run agents in parallel only if they touch different files. Never run two rspec processes at once: they share and purge one test database.
- Read its diff and run its checks yourself before you mark the step done.

**Blocked** means, for example: the code contradicts the plan in a way that changes the result, a step needs access or a decision you don't have, it needs an unplanned dependency or a breaking API change, or a check still fails after two real attempts to fix it. Stop, then say what is done, what blocks you and which options you see. Look for other open questions first, so that you ask once.

## 6. Verify

After each step, run the narrowest check that covers it: one spec file, one Vitest file or a type check. Commands are in `CLAUDE.md`. At the end:

1. Backend changed: the full rspec suite, and rubocop on the changed Ruby files.
2. `client/` changed: `pnpm check`. If `client/src` changed, also run `.\build.ps1`, once, after the last source change.
3. Behaviour visible in the browser changed: check it in the running app, or with the matching Playwright spec if its setup is available.
4. Go through the plan's own checks and risks for this part.
5. Read the full diff, including new files. Look for secrets, debug code, unrelated edits and mentions of the plan.

Never weaken or skip a test to make it pass. If a failure was there before your change, show that it was and report it.

## 7. Report

Keep it short:

- what works now, and where the main changes are
- checks that ran and their results, and anything you couldn't check
- where you departed from the plan, and why
- steps left for the user

Don't edit the plan file on your own. Show the checkboxes and notes you would update, and apply them only if the user agrees. The changes stay uncommitted; `/pr` commits them and also merges them into `develop`.
