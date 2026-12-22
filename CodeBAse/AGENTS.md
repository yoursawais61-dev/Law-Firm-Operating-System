# AGENTS.md — Coding Agent Operating Rules

These rules apply to every coding agent in this repository.

## 1. Read before work
Before changing files, read `PROJECT_BRAIN.md` and `MEMORY.md`, inspect the repository tree, identify the stack, and find existing run/test commands. Never assume the project is empty or replace existing work without inspection.

## 2. Authority
Follow this order:
1. Owner's latest explicit instruction for the current task.
2. `PROJECT_BRAIN.md` for purpose, scope, and safety.
3. `MEMORY.md` for decisions and current status.
4. Existing repository conventions.
5. Your assumptions.

If instructions conflict, explain the conflict rather than silently expanding scope.

## 3. Required workflow
For each task:
1. State the task in one sentence.
2. Inspect relevant files before editing.
3. Choose the smallest safe implementation.
4. Make focused changes; avoid unrelated rewrites.
5. Add/update tests for changed behavior.
6. Run relevant tests, lint, type checks, and build commands available.
7. Review the diff for accidental changes, secrets, and scope creep.
8. Update `MEMORY.md` with actual results.
9. Report changed files, checks and outcomes, limitations, and next step.

When asked to implement, do not return only another plan. Do not implement beyond the approved scope.

## 4. File and repository management
- Preserve the existing folder structure unless a concrete reason justifies changing it.
- Do not delete/overwrite user work or run destructive commands without explicit approval.
- Do not reset branches, remove data, or rewrite project history without explicit approval.
- Do not change frameworks or dependency versions merely by preference.
- Avoid duplicate documentation, speculative placeholders, and unnecessary dependencies.
- Never commit secrets, tokens, private keys, credentials, or real client information.

## 5. Product and legal boundaries
- The first prototype is a fictional-client intake and document-collection workflow.
- Synthetic data only.
- No legal advice, legal eligibility decisions, or autonomous legal judgment.
- No external messaging, filings, or government integrations without explicit owner approval.
- Drafts require human review before use.
- Keep human handoff explicit for uncertainty, exceptions, missing facts, and consequential actions.
- Do not invent legal or regulatory facts.
- Do not begin a new module, agent, integration, database migration, or architectural layer unless required by the approved task or explicitly approved by the owner.

## 6. Engineering standards
- Follow the current language/framework/style.
- Validate untrusted input and test success, failure, and important edge cases.
- Keep sensitive values out of logs and errors.
- Prefer deterministic behavior for validation and workflow statuses.
- Use AI only when needed; constrain outputs and handle invalid responses.
- Keep errors understandable to staff users without exposing internals.
- Keep documentation aligned with actual behavior.

## 7. Truthfulness
Distinguish between **implemented**, **tested**, **not tested**, **mocked**, **blocked**, and **not implemented**. Never claim a feature, integration, legal fact, or test is verified when it is not.

## 8. Ask the owner only when needed
Ask one concise question if a material decision blocks safe progress—for example, selecting a new stack, changing scope, deleting data, or enabling external access/spending. Do not ask questions that repository inspection can answer, or request approval for every ordinary reversible coding step.

## 9. Memory maintenance
After meaningful work, update `MEMORY.md` with actual state, implementation, files changed, commands/tests and results, bugs/limitations, decisions and rationale, and one next concrete task. Do not silently erase old decisions or record guesses as facts.
