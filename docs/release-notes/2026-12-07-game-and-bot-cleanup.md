---
date: 2026-12-07
branch: refactor/game-and-bot
base: dev
scenario-impact: none
---

# The computer player shares the game's rules and wastes less gas on lost races

Players see nothing new. The computer player and the shared game package are tidier: the limits the contracts enforce, address matching and the die-face mapping live in one place, and the computer no longer pays for a keeper move another player has already made, when the chain already shows it.

## Changes

- **`@busted/game`:**
  - `limits.ts` exports `MIN_PLAYERS`, `MAX_PLAYERS`, `PRESET_AVATAR_COUNT`, `LOBBY_LIMIT_MS`, `TURN_LIMIT_MS`, `VERIFICATION_LIMIT_MS`, `STUCK_REVEAL_LIMIT_MS` and `GAME_CLOCK_MS`. A test reads `TableRules.sol` and `AvatarRules.sol` and fails if they drift apart.
  - New exports: `sameAddress`, `facesFrom` (moved from the computer player) and `WILD_FACE`.
  - `BidFace` is now derived from `BID_FACES`. Quick picks no longer cast to `BidFace`.
- **Computer player:**
  - One `retry()` helper replaces seven retry loops.
  - `chain.ts` is split into `bluff-reads.ts`, `moves.ts`, `decryption.ts`, `profile-writes.ts` and `transactions.ts`.
  - `joinAndReady` now has a unit test.
  - The sleep helpers are replaced by `node:timers/promises`.
  - The seat service's types now live in `seat-service.ts`, not `server.ts`.
  - A top-up is logged under `amount`.
- **Fix:** before a keeper move, the computer re-checks the table at the chain's newest block, not the last block it saw. If the move check finds the game in the wrong state (`WrongStatus`), it logs `already settled` at info and sends nothing. All other refusals still warn.

## Removed

- `apps/bot/src/own-dice.ts` and its test, now `packages/game/src/face.ts`.
- The bot's private `PRESET_FACES`, `isLower` and `same`, plus three sleep helpers. Also the keeper duty's private `MIN_PLAYERS`, `CHECK_LIMIT_MS` and `STUCK_REVEAL_LIMIT_MS`.

## Verification

- New tests:
  - `retry`;
  - `sameAddress`;
  - the limits against the Solidity sources;
  - `moves`: two nonces in a row, and no transaction after a `WrongStatus` check.
- The race fix went red, then green. Two seat runner tests reproduce it: a reveal settled at a newer block, and a `WrongStatus` refusal. Both failed before the fix. A third test makes sure other refusals still warn.
- `pnpm preflight` passes.
- The computer was not run against Sepolia from this branch.
- A same-block race remains, where both settle transactions land in one block. Simulation cannot see that, so one of the two can still revert.
