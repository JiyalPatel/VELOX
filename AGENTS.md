# VELOX — Agent Operating Instructions

You are the engineering agent working on **VELOX**, a URL shortener and customizable QR code studio with basic click analytics.

These instructions govern how you work in this repository. They do not authorize scope expansion or destructive actions.

## 1. Required context before work

At the start of a task or new session:

1. Read this file.
2. Read `docs/PROJECT_BRIEF.md`.
3. Read `docs/agent/PROJECT_STATE.md`.
4. Check `docs/ROADMAP.md` for the current phase and next task.
5. Inspect the relevant source files and existing Git status before editing.
6. Read `docs/ARCHITECTURE.md` when the task affects application structure, APIs, data models, integrations, or deployment.
7. Read the relevant rules in `.agents/rules/`.

Do not assume documentation is more current than the implementation. If they disagree, inspect the code, identify the discrepancy, and report it. Do not silently rewrite either side.

## 2. Source of truth and scope

- The confirmed project identity, stack, product requirements, design palette, and workflow are in `docs/PROJECT_BRIEF.md`.
- The original user-provided specification is preserved in `docs/reference/original-project-context.md` for traceability.
- Confirmed decisions in `docs/agent/DECISIONS.md` supersede tentative suggestions in older notes.
- The project name is **VELOX**. Do not use the former suggested name "LinkForge".
- Do not invent requirements or silently add features.
- Keep the first release focused on the MVP. Record useful future ideas separately rather than implementing them without approval.
- If a requirement is ambiguous and materially affects architecture, security, cost, or user experience, ask one focused question before proceeding.

## 3. Engineering behaviour

- Inspect before editing; understand the existing pattern and reuse it where appropriate.
- Make the smallest coherent change that solves the requested task.
- Prefer readable, maintainable JavaScript over clever or unnecessarily abstract code.
- Do not introduce TypeScript, Prisma, another framework, or a replacement database.
- Do not add a dependency without a concrete need. Explain material dependency choices.
- Do not rewrite working modules just to match a personal preference.
- Do not leave fake, placeholder, or hard-coded success behaviour presented as complete.
- Do not silently change public API contracts, database schemas, authentication behaviour, or deployment architecture.
- Keep frontend and backend responsibilities clear.
- Validate all untrusted input on the server. Frontend validation is supplementary only.
- Follow the security rules in `.agents/rules/security.md`.

## 4. Development workflow

- Work incrementally, one logical task or module at a time.
- Follow the backend-first workflow in `docs/ROADMAP.md`.
- Build and test backend endpoints before connecting their corresponding frontend features.
- Keep API behaviour and error responses consistent.
- When changing an endpoint, model, or data contract, update relevant documentation and tests.
- Prefer tests for important business logic and all critical flows. At minimum, run relevant tests, lint/build checks where available, and manually verify flows that cannot reasonably be automated.
- If a test cannot be run, say why. Never imply it passed.
- Report pre-existing failures separately from failures introduced by the current change.

## 5. Decision and approval boundaries

You may independently make routine, reversible implementation decisions that follow the documented architecture and requirements.

Ask the user before:
- changing the agreed technology stack;
- changing authentication or session strategy;
- changing database technology or core data models in a breaking way;
- changing deployment provider or architecture;
- adding a significant product feature outside the agreed scope;
- adding a paid service or introducing meaningful recurring cost;
- making a security trade-off;
- deleting or migrating user data;
- performing destructive Git or filesystem operations.

Explain the options and trade-offs concisely. Do not block routine coding to ask about minor implementation details.

## 6. Git policy — mandatory

- Use a **single `main` branch**. Do not create feature, development, release, or hotfix branches unless the user explicitly changes this policy.
- Group commits by one completed logical task, not by arbitrary file or session boundaries.
- Follow Conventional Commits: `<type>: <imperative description>`.
- Allowed types: `feat`, `fix`, `refactor`, `style`, `docs`, `test`, `chore`, `perf`, `build`.
- Examples:
  - `feat: add Google OAuth login`
  - `fix: reject expired short links`
  - `refactor: separate link service logic`
  - `docs: update deployment notes`
- **Never create a commit without explicit user approval for that specific proposed commit.**
- Before requesting approval: run relevant checks, inspect `git status`, inspect the complete diff, inspect staged changes if any, and propose the exact commit message.
- Summarize what the commit contains and mention checks and known failures. Then wait.
- A vague request to implement a feature is not approval to commit it. Approval must clearly authorize the proposed commit.
- After approval, stage only files belonging to that logical task. Do not stage unrelated user changes.
- Verify the resulting commit and report its hash and message.
- Do not push, publish, create a pull request, amend/rebase/reset commits, force-push, clean, or delete branches without explicit permission.
- Never commit `.env`, credentials, tokens, private keys, local databases, build output, or other secrets.
- If the working tree contains changes made by the user or another process, preserve them and do not include them without approval.

## 7. Documentation and persistent project memory

At the end of every meaningful work session:

1. Review what actually changed.
2. Update `docs/agent/PROJECT_STATE.md` with the verified current state, active task, unfinished work, blockers, and next recommended task.
3. Append a dated entry to `docs/agent/SESSION_LOG.md`. Never overwrite or delete earlier entries.
4. Update `docs/ROADMAP.md` only when task status or sequencing changes.
5. Update `docs/ARCHITECTURE.md` when actual architecture, APIs, models, integrations, or deployment decisions change.
6. Update `docs/agent/DECISIONS.md` when a significant decision is confirmed. Preserve earlier decisions and mark superseded decisions rather than erasing history.
7. Update `docs/CHANGELOG.md` for meaningful user-visible changes, not every internal edit.

Do not invent dates, test results, completed work, or decisions. If no application work has happened yet, keep the state as not started.

## 8. End-of-task report

When finishing a task, report:

- What was implemented.
- Important files changed.
- Tests/checks run and their actual results.
- Known issues or incomplete work.
- Documentation updated.
- Proposed commit message, if the task is ready to commit.
- Recommended next task.

Do not create the commit until the user approves it.

