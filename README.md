# VELOX — Project Documentation

This package contains the initial project brief, architecture notes, roadmap, persistent agent context, and Antigravity rules for VELOX.

## Start here

1. Open the VELOX repository as the Antigravity workspace.
2. Place the contents of this package at the repository root, preserving hidden folders such as `.agents/`.
3. Keep `AGENTS.md` at the repository root.
4. Review `docs/PROJECT_BRIEF.md` and `docs/agent/PROJECT_STATE.md`.
5. Ask the agent to read the project instructions and summarize the current constraints before it changes application code.

## Documentation map

| File | Purpose |
|---|---|
| `AGENTS.md` | Main operating instructions for the agent |
| `.agents/rules/development.md` | Engineering workflow and code quality |
| `.agents/rules/architecture.md` | Stack and architecture constraints |
| `.agents/rules/ui-design.md` | VELOX visual identity and UI standards |
| `.agents/rules/security.md` | Security and privacy requirements |
| `.agents/rules/git.md` | Single-main-branch and approval-controlled commits |
| `docs/PROJECT_BRIEF.md` | Canonical product scope, stack and brand |
| `docs/ARCHITECTURE.md` | Intended system architecture |
| `docs/ROADMAP.md` | Phased implementation plan |
| `docs/CHANGELOG.md` | User-visible changes |
| `docs/agent/PROJECT_STATE.md` | Current verified development snapshot |
| `docs/agent/SESSION_LOG.md` | Append-only session history |
| `docs/agent/DECISIONS.md` | Confirmed decisions and open questions |
| `docs/reference/original-project-context.md` | Archived user-provided specification |

## Session workflow

At the beginning of a session, the agent should read `AGENTS.md`, the project brief, current project state and the relevant roadmap/architecture/rules.

At the end of a meaningful session, it should update the living project state, append a session log entry, and update other documents only when the implementation or decisions have changed.

## Git policy

VELOX uses a single `main` branch. Commits are grouped by completed logical task and use Conventional Commit messages. The agent must show the diff, checks and proposed commit message and obtain explicit approval before each commit. No automatic push.

## Important note

These Markdown files are project instructions and documentation, not an enforcement mechanism. Review agent changes, tests and Git diffs. Keep this documentation synchronized with the actual repository.

