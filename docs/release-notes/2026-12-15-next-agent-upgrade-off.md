---
date: 2026-12-15
branch: chore/next-agent-upgrade-off
base: dev
scenario-impact: none
---

# Next.js no longer writes an AGENTS.md into the web app

Next.js 16.5 started writing an `AGENTS.md` with upgrade reminders into `apps/web` on every dev-server start, and could stop `next dev` or `next build` with a reminder when a coding agent ran them. This switches that off, matching the existing `agentRules: false`. Decision: [ADR-2026-12-15-next-agent-upgrade-off](../adr/ADR-2026-12-15-next-agent-upgrade-off.md).

## Changes

- `apps/web/next.config.ts`: `experimental.agentUpgrade: false`.

## Removed

- Nothing in the repository. Next.js stops generating `apps/web/AGENTS.md` and its upgrade reminders.

## Verification

- `next dev` from a clean checkout lists `agentUpgrade` as off and creates no `apps/web/AGENTS.md`; `git status` stays clean.
- `pnpm preflight` passes, including the production build and smoke test.
