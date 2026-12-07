---
date: 2026-12-07
branch: chore/repo-tooling
base: dev
scenario-impact: none
---

# Cleaner repository tooling

Nothing changes for players. Contributors get one shared lint and TypeScript setup for the Node packages, a shorter CI file, a bot image that rebuilds faster, and a fresh clone that builds with `pnpm i && pnpm build`.

## Changes

- **Dependencies:** the workspace override that held typescript-eslint at 8.72.1 is gone, so the 8.74.0 every package declares is what installs, and Dependabot's bumps take effect again.
- **Lint and TypeScript:** `eslint.base.mjs` and `tsconfig.base.json` at the root hold the settings the bot, game and contracts packages shared by copy. Every Node package targets ES2023, and the game package now bans `console` like the bot. Contracts keeps CommonJS and console output for its tasks. The lint plugins are root dev dependencies.
- **CI:** jobs set up pnpm, Node and the install through `.github/actions/setup`. The `tests (web and contracts)` job is now `tests`; the required check, `quality`, is unchanged.
- **Bot image:** `apps/bot/Dockerfile` fetches packages from the lockfile before copying any source, then copies only the bot, game and contracts packages and installs offline. `.dockerignore` lets in only those packages and the root manifests.
- **Slither:** compiles each contract with the optimizer runs it is deployed with (50 for `Bluff`) instead of 800 for every file, so it no longer warns that `Bluff` is over the size limit. The runs live in `packages/contracts/config/optimizer-runs.json`, read by both `hardhat.config.ts` and `scripts/slither.sh`.
- **Fresh clone:** `pnpm build` and `pnpm typecheck` compile the contracts first, so the generated ABIs exist.
- **Contract tests:** one typed `deployUups(name, args)` helper replaces the `as unknown as` casts and `getFunction` calls; the invariant test throws when a seat has no signer.
- **Docs:** Hardhat variables are set with `pnpm --filter @busted/contracts exec hardhat vars set`, not `npx`. The engineering standards describe the pragmas the code uses: `^0.8.27` for contracts, interfaces and mocks, `^0.8.24` for the rule libraries and `RulesHarness`.
- **Git:** `.claude/worktrees/` is ignored by Git and Prettier.

## Removed

- The `reserve-nicknames`, `deploy-invites` and `link-invites` Hardhat tasks, their `deploy-invites:sepolia` and `link-invites:sepolia` scripts and tests. They ran once on Sepolia on 2026-11-16. `ChipFaucet.reserveExistingNicknames` is unchanged.
- `recordedProxy` and the optional `BluffInvites` entry in `DeploymentRecord`.
- The per-package copies of the lint plugins and compiler settings.

## Verification

- `pnpm preflight` passes.
- A fresh clone of the branch runs `pnpm i --frozen-lockfile && pnpm typecheck && pnpm build`.
- `docker build -f apps/bot/Dockerfile .` builds the bot image, and the container refuses to start without its settings, as the bot smoke test expects.
- Contract tests, including `limits.test.ts`, pass; recompiling after moving the optimizer runs into `config/optimizer-runs.json` produced no new artifacts.
- No app screens changed, so nothing was clicked in the running app.
