# MEMORY — Project State and Continuity

This file records actual project state, not intentions presented as completed work. Update it after each meaningful implementation session.

## Project
**Name:** Immigration Law Firm — Manual Work Elimination System  
**Purpose:** Reduce repetitive operational work for U.S. immigration law firms while preserving human responsibility for legal judgment and important approvals.

## Core method
**WORK → BOTTLENECK → REQUIREMENT → CAPABILITY → HUMAN HANDOFF**

Identify real work and its bottleneck first. Choose the simplest reliable solution; an AI agent is not the default.

## Approved starting point
A narrow prototype for a **fictional-client intake and document-collection workflow**:
- Create/view a fictional intake record.
- Validate required fields and show missing information.
- Track requested documents and status.
- Show outstanding items and progress.
- Draft a follow-up message for staff review.
- Test workflow behavior and error handling.

This is an operational prototype, not a legal eligibility engine. Use synthetic data only.

## Non-negotiable constraints
- No real client/beneficiary data or confidential case files.
- No autonomous legal decisions or legal advice.
- No external messages, filings, or government-system integrations.
- No production deployment or real-client onboarding without explicit approval.
- Human review for drafts, uncertainty, exceptions, and consequential actions.
- No silent scope expansion or invented legal/regulatory facts.
- Verify legal/regulatory facts against authoritative sources before relying on them.

## Decisions and unknowns
- Existing repository and stack: **not yet inspected by this starter setup**.
- Existing application/files: **not yet inspected by this starter setup**.
- Firm case-management system: **unknown**.
- Production deployment and multi-tenant requirements: **not decided; out of scope for first prototype**.
- Pilot-firm workflow requirements: **not yet validated with a firm**.
- No production data or external integrations approved.

## Work log
### Starter instructions
- Prepared `PROJECT_BRAIN.md`, `AGENTS.md`, and `MEMORY.md`.
- These instruction files do not prove application code exists or works.
- No application code has been inspected or changed by preparing these files.
- No application tests have been run by preparing these files.

## Current status
**Instruction foundation drafted.** Repository-specific setup and implementation remain unverified.

## Next concrete task
Open the existing project folder in the IDE and run the prompt in `START_HERE_PROMPT.md`. The agent must inspect the real repository, identify the stack and run/test commands, report existing state, then implement the smallest useful vertical slice of the approved fictional intake/document-tracking workflow without unrelated rewrites.
