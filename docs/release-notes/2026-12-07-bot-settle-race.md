---
date: 2026-12-07
branch: fix/bot-settle-race
base: dev
scenario-impact: none
---

# The computer stops racing players to settle a called bluff

When a bluff is called or a table checks its seats, the computer no longer sends the settling move at the same moment as the player's browser. It waits its place in line after the proof arrives, checks the table again, and stays out if the player already settled it, so it stops paying for moves that fail.

## Changes

- **Bot:** after it has the proof for `settleReveal` or `confirmSeats`, the computer waits its own keeper stagger (its keeper position × `KEEPER_STAGGER_MS`, measured from when the proof arrived; first in line waits nothing), re-reads the table at the newest block and sends only if the move is still due. When it is not, it logs `already settled` at info level. The existing `WrongStatus` handling stays.
- The stagger is derived from `keeperDuty` alone: the computer's due time minus the earliest due time of any seated player, so the keeper order and timing rules stay in `@busted/game`.
- A computer that is not first in line may settle up to 8 seconds later than before, per position ahead of it.

## Removed

- Nothing.

## Verification

- New seat runner tests: the other player settles during the wait and nothing is sent (`already settled` logged); still due after the wait sends exactly once after 8 seconds, for both `settleReveal` and `confirmSeats`; first in line settles without waiting. The race test failed before the fix.
- `pnpm preflight` passes.
- Bot only; no app screens changed, so nothing was clicked in the running app.
