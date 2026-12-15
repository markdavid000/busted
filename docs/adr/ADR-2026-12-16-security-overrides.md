# ADR-2026-12-16: Force patched versions of flagged packages

- **Status:** Accepted
- **Approved by:** MarkDavid, 16th Dec 2026, in chat
- **Companion:** [ADR-2026-12-16-security-overrides-for-dummies.md](ADR-2026-12-16-security-overrides-for-dummies.md)

## Context

GitHub reports 48 open Dependabot alerts (1 critical, 19 high, 22 medium, 6 low). Every one is a package pulled in indirectly by another package; none is a direct dependency of a workspace. The parents decide the versions, so Dependabot can't open update pull requests for them.

Where they come from:

- **Contract tooling (most alerts):** Hardhat 2.29.1 and its helpers bring old `undici`, `@fastify/busboy`, `adm-zip`, `cookie`, `tmp`, `uuid` and `ws` 7. Mocha, `solidity-coverage`, `typechain` and `hardhat-gas-reporter` bring old `glob`, `minimatch`, `diff`, `serialize-javascript` and `bn.js`. `cross-env` brings `cross-spawn` (the critical alert, Windows only). None of this ships to players.
- **Shipped in the web app or the bot:** `ws` 8.21.0 and 8.22.2 (through ethers, viem and Solana libraries in Privy) and `zod` 3 (through WalletConnect and Coinbase's wallet code in Privy).
- **Web build tooling:** `terser` through Vite.

Moving Hardhat 2 to Hardhat 3 would clear the contract-tooling alerts at the source, but it's a large migration of the config, plugins, tests, coverage and the Zama Hardhat plugin.

## Options considered

### Option A: leave the alerts open

No work, but the alert list stays at 48, real problems hide among them, and the shipped `ws` flaw stays.

### Option B: pnpm overrides to patched versions

Add entries to `overrides` in `pnpm-workspace.yaml` (where `wasm-feature-detect` is already pinned). Each entry is limited to the vulnerable range, so only flagged copies move, and each pins an exact patched version. Several jump a major version inside the contract tooling (`undici` 5 to 6, `glob` up to 14, `minimatch` up to 11, `adm-zip` 0.4 to 0.6, `tmp` 0.0 to 0.2, `uuid` 8 to 11, `cookie` 0.4 to 0.7, `serialize-javascript` 6 to 7, `diff` 7 to 8), so they're kept only because the full contract suite, coverage, upgrade-safety check and preflight pass with them.

### Option C: migrate to Hardhat 3

Clears the contract-tooling alerts properly but is a much larger change with risk to the contract tests and the Zama plugin. Not justified to fix tooling that never ships.

## Decision

Option B. Add these overrides:

| Range overridden              | Pinned to | Brought in by                                         |
| ----------------------------- | --------- | ----------------------------------------------------- |
| `ws@>=7.0.0 <7.5.14`          | 7.5.15    | Hardhat                                               |
| `ws@>=8.0.0 <8.23.0`          | 8.23.2    | ethers, viem, Solana libraries (ships)                |
| `cross-spawn@>=7.0.0 <7.1.1`  | 7.1.2     | `cross-env`                                           |
| `terser@>=5.0.0 <5.51.3`      | 5.51.4    | Vite                                                  |
| `bn.js@<4.12.3`               | 4.12.5    | `solidity-coverage`, ethers v5 helpers                |
| `undici@<6.29.1`              | 6.29.2    | Hardhat                                               |
| `@fastify/busboy@<3.2.2`      | 3.2.7     | `undici`                                              |
| `adm-zip@<0.6.1`              | 0.6.1     | Hardhat                                               |
| `cookie@<0.7.0`               | 0.7.2     | Hardhat's Sentry client                               |
| `diff@>=6.0.0 <8.0.3`         | 8.0.4     | Mocha 11                                              |
| `glob@<14.0.6`                | 14.0.9    | Mocha, `typechain`, `solidity-coverage`, gas reporter |
| `minimatch@>=7.0.0 <11.0.8`   | 11.0.13   | `glob`, OpenZeppelin upgrades, typescript-eslint      |
| `serialize-javascript@<7.1.3` | 7.1.5     | Mocha                                                 |
| `tmp@<0.2.6`                  | 0.2.7     | `solc`                                                |
| `uuid@<11.1.1`                | 11.1.1    | Hardhat                                               |

Left open, because forcing a version can't fix them:

- `elliptic` 6.6.1 (low): no patched version exists. Contract tooling only, never shipped.
- `zod` 3.22.4 and 3.25.76 (2 high): the fix exists only in `zod` 4, which is not compatible with 3. They come from WalletConnect and Coinbase inside Privy and clear when those update. Busted never passes player input to them.

## Diagram

```
pnpm install
   │
   ├─ parent asks for a vulnerable range ──► override pins the patched version
   │
   └─ parent asks for a safe version ─────► unchanged
```

## Consequences

- 45 of 48 alerts close once the change reaches `main` (Dependabot reads the default branch's lockfile).
- When a parent later updates past the vulnerable range, its entry stops matching and does nothing; entries can then be removed. Each override is reviewed when its parent changes.
- A future Hardhat or Mocha update could clash with a forced version. CI's contract tests and coverage catch that.

## Verification

- `pnpm install` with the overrides, then: `pnpm compile`, all 261 contract tests, contract coverage (100% lines, 95.81% branches, unchanged) and its threshold check, the upgrade-safety check against the live Sepolia proxies, and the full `pnpm preflight` including the production build and smoke test.
- A script matched every alert's vulnerable range against the new lockfile: only `elliptic` and the two `zod` 3 alerts still match.
