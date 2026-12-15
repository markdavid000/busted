# Switch off Next.js's upgrade reminders, in plain English

- **Status:** Proposed
- **Technical version:** [ADR-2026-12-15-next-agent-upgrade-off.md](ADR-2026-12-15-next-agent-upgrade-off.md)

## What is the problem?

Next.js is the toolkit the Busted website is built with. Its latest version writes an extra instruction file for AI coding assistants into the project every time the site is started for development. Busted already has its own rulebook for those assistants, so the extra file competes with it, keeps showing up as a new file, and was nearly saved into the project by mistake. Its reminders can also stop the site from starting while an assistant is working.

## What are we doing about it?

We switch the reminders off with one setting. Busted already switches off a similar Next.js feature the same way.

## What changes for people?

Players see no difference. Developers and AI assistants no longer get the extra file or the interruptions. It takes minutes and costs nothing.

## What could go wrong?

We lose Next.js's own nudge about security updates. That's covered: Dependabot already opens a pull request for every update, and GitHub flags known security problems.
