---
date: 2026-12-07
branch: chore/contract-cleanup
base: dev
scenario-impact: none
---

# Tidier game contracts: Bluff 1.6.0 and ChipFaucet 1.3.0

Players notice nothing. The chips contract loses two functions nobody uses, and the game contract writes each of its checks once instead of several times. Every move, error, event and saved value stays the same ([ADR](../adr/ADR-2026-12-07-contract-cleanup-and-settle-race.md)).

## Changes

- **`Bluff` 1.6.0:** internal refactors only.
  - Private helpers `_requireHost`, `_requireTurn`, `_requireDeadlinePassed`, `_deadlineAfter`, `_cancelExpired` and `_word` replace the copied checks.
  - `_removeSeat` uses `_seatIndex`.
  - `openTables` no longer overflows when `limit` is huge. Results for every input that worked before are the same.
  - The ABI is identical; only `version()` returns "1.6.0".
  - Bytecode shrinks from 24,266 to 23,954 bytes.
- **`ChipFaucet` 1.3.0:** `CLAIM_CHIPS` is written as `100 * TableRules.CHIP_UNIT`, still 100 chips. Bytecode shrinks from 10,011 to 8,890 bytes.
- **`avatarOf`:** keeps its `(preset, image)` shape. A picture saved before 1.3.0 still reads back, and choosing a preset still clears it.

## Removed

- `ChipFaucet.setAvatarImage`, the `InvalidAvatarImage` error, and `AvatarRules.isValidImage` / `MAX_IMAGE_LENGTH`. Picture uploads were cut earlier.
- `ChipFaucet.reserveExistingNicknames` and the `NicknameReserved` event. This was a one-off migration that ran on 2026-11-16.
- `BidRules.FACES`, a copy of `MAX_FACE`.
- The tests of the removed functions. Two new tests cover the stored data they left behind: a legacy picture, and a legacy nickname.
- The web app's message for `InvalidAvatarImage`.

## Verification

- **Red, then green:** a new `openTables` test with `limit = 2^256 - 1` reverted with panic 0x11 on 1.5.0, and passes on 1.6.0.
- **Contract suite:** 261 passing. Seven tests of the removed functions were deleted and three added; no other test changed except the version numbers.
- **ABI diff against the previous build:**
  - `Bluff`: no change.
  - `ChipFaucet`: exactly `setAvatarImage`, `reserveExistingNicknames`, `InvalidAvatarImage` and `NicknameReserved` removed.
- **Storage layout:** `validate-layout:sepolia` reports a safe upgrade for all four deployed proxies.
- **Sepolia, upgraded on 2026-12-07 and verified on Etherscan:**
  - `ChipFaucet` proxy `0xfdB7…A2DC` now runs implementation `0x5498634644a6dfd32Cbd210f02cD51F256033444`, and `version()` returns 1.3.0.
  - `Bluff` proxy `0x46B6…E23e` now runs implementation `0xe403BcE4e154E903D7D7f6Cd7E8c99D24cd13237`, and `version()` returns 1.6.0.
