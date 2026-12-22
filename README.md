# Law Firm Operating System

**A clearer workspace for immigration law operations.**

From the first intake to the final staff review, bring recurring work, documents, and deadlines into one local workspace.

![Illustrated workflow from intake through document review to staff handoff](docs/workflow.svg)

## What is it for?

This prototype explores how small U.S. immigration firms can reduce repetitive administrative work while keeping attorneys and staff responsible for decisions.

| Workspace | What you can explore |
| --- | --- |
| Discovery | Log recurring tasks and estimate monthly effort. |
| Intake | Enter a fictional case and track missing information. |
| Documents | Track requested records and draft staff follow-ups. |
| Forms | Map fields across forms and review consistency and completeness. |
| Docket | Record notices and review calculated dates. |
| Client portal | Explore document onboarding and case progress. |

## Get started

Install Node.js and npm, then open a terminal in the repository root.

```bash
cd CodeBAse
npm install
npm start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) in your browser. Keep the terminal running while you use the workspace. Press Ctrl+C to stop it.

## Explore a sample workflow

1. Open the discovery workspace and review the task inventory.
2. Open intake and examine the fictional case profile.
3. Review the document checklist and missing items.
4. Explore form consistency and docket views.
5. Review drafts and handoff prompts before using any output.

Use fictional information only. The prototype stores local data in `CodeBAse/data/database.json`. Avoid entering real client information.

## Project layout

```text
Law-Firm-Operating-System/
├── README.md
├── docs/                    Workflow illustration
├── CodeBAse/                Application and tests
│   ├── server.js            Local server
│   ├── index.html           Workspace interface
│   ├── app.js               Browser behavior
│   ├── data/                Local sample data
│   └── tests/               Automated checks
└── Designing the whole law firm/  Design screenshots
```

## Run the checks

From `CodeBAse` run `npm test`.

## Project boundaries

This is an operational prototype. It does not provide legal advice, determine eligibility, submit filings, or replace professional review. Verify forms, rules, and dates with authoritative sources before any real-world use.
