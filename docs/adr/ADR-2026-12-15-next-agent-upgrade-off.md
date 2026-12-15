# ADR-2026-12-15: Switch off Next.js agent upgrade reminders

- **Status:** Proposed
- **Approved by:** (name, date; filled in by the maintainer)
- **Companion:** [ADR-2026-12-15-next-agent-upgrade-off-for-dummies.md](ADR-2026-12-15-next-agent-upgrade-off-for-dummies.md)

## Context

Next.js 16.5.0 (merged in #147) turns on `experimental.agentUpgrade` with the `security` policy by default. With it on, Next.js (bundled guide `next-config-js/agentUpgrade.md`):

- writes a managed block into `apps/web/AGENTS.md` on every `next dev` start, creating the file if it is missing;
- shows upgrade reminders during `next dev` and `next build`. When a coding agent runs the command, the first eligible reminder stops it with instructions to report the upgrade.

Problems this causes here:

- The repository's agent rules live in the root `AGENTS.md`, which every agent reads. A second, generated `AGENTS.md` in `apps/web` adds instructions nobody in this project wrote.
- The file reappears as an untracked change after every dev-server start. On 2026-12-15 one was committed by mistake on `fix/landing-demo-bubble` and had to be removed.
- A reminder can stop `next dev` or `next build` midway through an agent's task.
- The project already switched off Next.js's other generated agent file with `agentRules: false`.

Upgrades are already covered elsewhere: Dependabot opens update pull requests, GitHub security alerts flag known advisories, and `next build` in CI still runs on every pull request.

## Options considered

### Option A: keep the default

Keep reminders. Add `apps/web/AGENTS.md` to `.gitignore` so it is never committed. Agents still get stopped by reminders, and the generated instructions still sit next to the code.

### Option B: set `experimental.agentUpgrade: false`

One line in `apps/web/next.config.ts`. Next.js removes the managed block on the next `next dev` and writes no file. No reminders during `next dev` or `next build`. `next upgrade --agent` stays available if someone runs it by hand.

## Decision

Option B. Set `experimental.agentUpgrade: false` in `apps/web/next.config.ts`, next to the existing `agentRules: false`.

## Diagram

```
next dev / next build
   │
   ├─ agentRules: false        → no generated docs rules      (already)
   └─ agentUpgrade: false      → no apps/web/AGENTS.md block,  (this ADR)
                                 no upgrade reminders
upgrades ← Dependabot PRs + GitHub security alerts + CI build
```

## Consequences

- No generated `AGENTS.md` in `apps/web`; agents read only the project's own rules.
- Agent-run `next dev` and `next build` are no longer stopped by reminders.
- Next.js no longer warns in the terminal about security releases. Dependabot and GitHub security alerts remain the signal.
- Nothing to remove or migrate. No packages added or removed.

## Verification

- Start `next dev` in a clean checkout: no `apps/web/AGENTS.md` is created, and `git status` stays clean.
- `pnpm preflight` passes, including the production build and smoke test.
