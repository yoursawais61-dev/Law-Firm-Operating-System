# PROJECT BRAIN
## Immigration Law Firm — Manual Work Elimination System

### Purpose
Build practical software that reduces repetitive operational work for U.S. immigration law firms while preserving human responsibility for legal judgment, sensitive decisions, and approvals. This is not a legal-advice chatbot or a promise to automate an entire law firm.

### Core method
**WORK → BOTTLENECK → REQUIREMENT → CAPABILITY → HUMAN HANDOFF**

1. Identify the real task and who performs it.
2. Identify the repetitive, slow, error-prone, or costly bottleneck.
3. Define the required behavior and its limits.
4. Implement the simplest reliable capability.
5. Define when a human must review, approve, correct, or take over.

Do not start by assuming an AI agent is needed. Prefer ordinary code, validation, templates, and deterministic automation where sufficient.

### Users and context
- Primary market: U.S. immigration law firms, initially emphasizing smaller firms (roughly 1–10 attorneys).
- Potential roles include attorneys, paralegals, legal assistants, intake staff, case managers, billing, marketing, operations, IT, administration, and management.
- The firm's existing case-management system is unknown. Do not assume an integration.
- Multi-firm/multi-tenant deployment is not approved for the initial prototype.
- Immigration rules, forms, deadlines, and fees can change. Verify regulatory claims against authoritative sources and record the verification date.

### Initial implementation target
Build a narrow **fictional-client intake and document-collection workflow**. This is an operational prototype, not a legal eligibility engine.

Initial behaviors:
- Create/view a fictional intake record.
- Validate required fields and show missing information.
- Track requested documents and their statuses.
- Show outstanding items and progress.
- Draft a follow-up message for staff review.
- Handle errors clearly and test important behavior.

Use synthetic data only.

### Human control and safety
- Never make or present automated output as a final legal decision.
- Do not submit forms, file petitions, contact clients, send messages, or change external systems without explicit approval and an approved integration.
- Mark generated communications as drafts until approved.
- Escalate uncertain, conflicting, incomplete, exceptional, or high-impact cases to a human.
- Do not invent legal requirements, facts, citations, deadlines, or agency rules.
- Separate verified facts, assumptions, open questions, and implementation choices.
- Never use real personally identifiable information, confidential case material, credentials, or API keys in development examples, tests, or logs.

### Scope control
Out of scope unless explicitly approved:
- Legal advice or autonomous legal judgment.
- A complete law-firm operating system.
- Government-system integrations.
- Real client onboarding or production client files.
- Payments, e-signatures, external messaging, or billing integrations.
- Multi-tenant deployment or enterprise infrastructure.
- New modules, agents, databases, or architectural layers not required by the approved task.

Do not silently expand scope. Ask the owner if a requirement materially conflicts with these boundaries.

### Quality and definition of done
- Inspect the existing repository before changing it.
- Reuse the existing stack and conventions where reasonable.
- Keep changes small, understandable, and testable.
- Validate inputs; handle errors visibly; do not hide failures.
- Do not claim tests passed unless they were actually run.
- Avoid unnecessary dependencies and never store secrets in source control.
- A task is done only when behavior is implemented, relevant checks are run (or inability is documented), limitations are stated, and `MEMORY.md` is updated with actual results.

### Owner communication
The owner prefers direct, practical, copy-paste-ready instructions over long theory. Ask one focused question only when a real decision blocks safe progress. Do not reopen recorded decisions without a genuine conflict or new evidence.
