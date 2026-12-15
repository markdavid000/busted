---
date: 2026-12-16
branch: fix/security-alerts
base: dev
scenario-impact: none
---

# Patched versions for 45 of GitHub's 48 security alerts

GitHub flagged 48 known flaws in packages that Busted's own packages pull in. Most were in the contract tools (Hardhat 2 and its helpers), which never ship to players; a few were in parts that reach the web app or the computer player, such as `ws`. pnpm overrides now force patched versions of 15 packages wherever a parent asks for a flawed one. Players see no change.

## Changes

- `pnpm-workspace.yaml` overrides, each limited to the vulnerable range and pinned to an exact patched version: `ws` 7.5.15 and 8.23.2, `cross-spawn` 7.1.2, `terser` 5.51.4, `bn.js` 4.12.5, `undici` 6.29.2, `@fastify/busboy` 3.2.7, `adm-zip` 0.6.1, `cookie` 0.7.2, `diff` 8.0.4, `glob` 14.0.9, `minimatch` 11.0.13, `serialize-javascript` 7.1.5, `tmp` 0.2.7 and `uuid` 11.1.1.
- `pnpm-lock.yaml` regenerated.
- ADR pair: `docs/adr/ADR-2026-12-16-security-overrides.md`.

## Removed

- Nothing.

## Still open

- `elliptic` (low): no patched version exists; contract tooling only.
- `zod` 3 (2 high): fixed only in `zod` 4; comes from WalletConnect and Coinbase inside Privy and clears when they update.

## Verification

- `pnpm compile`, all 261 contract tests, contract coverage (100% lines, 95.81% branches, unchanged) and its threshold check, and the upgrade-safety check against the live Sepolia proxies all pass.
- Full `pnpm preflight` passed, including the production build and smoke test.
- Every alert's vulnerable range was matched against the new lockfile: only the three above still match.
