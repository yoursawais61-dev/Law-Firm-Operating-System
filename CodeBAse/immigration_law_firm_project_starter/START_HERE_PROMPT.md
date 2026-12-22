# START HERE — First Coding Agent Prompt

Copy the prompt below into your coding agent while your existing project folder is open.

---

You are working inside my existing repository for the **Immigration Law Firm — Manual Work Elimination System**.

First read `PROJECT_BRAIN.md`, `AGENTS.md`, and `MEMORY.md` completely. They define the product, constraints, and recorded state.

## Step 1 — Inspect before editing
- List the existing project structure.
- Identify the framework, language, package manager, entry points, and existing UI/backend.
- Find the commands to run and test the project from existing files.
- Check Git status if available.
- Do not expose secrets or print environment-file contents.
- Do not modify files during this initial inspection.

## Step 2 — Report briefly
Tell me what exists, what is missing/broken, which run/test commands are available, the smallest useful implementation to do next, and any real blocker. Do not ask questions that repository inspection can answer. Do not start another long planning cycle.

## Step 3 — Implement the first vertical slice
Unless an actual blocker makes it unsafe or impossible, implement a small, coherent version of a **fictional-client intake and document-collection workflow** using the existing stack.

The user should be able to:
- Create or enter a fictional intake record.
- See required-field validation and missing information.
- Track requested documents with statuses such as `not_requested`, `requested`, `received`, and `needs_review`.
- See outstanding items and workflow progress.
- Generate a follow-up message as a **draft only** for staff review.
- See clear validation and error messages.

Use fake demonstration data only. Do not add legal eligibility decisions, legal advice, external messaging, government integrations, or production-client handling.

Keep changes focused. Reuse the current stack and structure. Do not replace the framework, add a database, create agents, add external services, or restructure the repository unless truly required. If a major decision blocks progress, explain it and ask one focused question.

## Step 4 — Verify
- Add/update tests for the implemented behavior.
- Run relevant tests and available checks.
- Report the exact commands and actual results.
- If a check cannot run, explain why.
- Review the final diff for unrelated changes and secrets.

## Step 5 — Update memory
Update `MEMORY.md` with actual results, changed files, checks run, known limitations, and the single next task. Never mark work complete without evidence.

## Final response format
Keep the report practical:
- **Implemented**
- **Files changed**
- **Tests/checks and results**
- **Known limitations**
- **Next task**

Start by inspecting the repository now. Do not return only another plan.
