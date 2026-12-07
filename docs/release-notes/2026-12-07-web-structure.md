---
date: 2026-12-07
branch: refactor/web-structure
base: dev
scenario-impact: none
---

# The web app's table code is split into small, named pieces

Players see the same game. The two large table hooks, the seat and the boards are broken into focused hooks, pure functions and one component per file, so each piece can be read and tested on its own.

## Changes

- The web app uses `@busted/game` for `MIN_PLAYERS`, `GAME_CLOCK_MS`, `WILD_FACE`, `facesFrom`, `sameAddress` and `PRESET_AVATAR_COUNT` instead of its own copies. The recent-blocks window is defined once in `lib/recent-blocks.ts`.
- `useGame` runs the bluff reveal through `useRevealFlow`, a reducer with a typed action union (`lib/reveal-flow.ts`). Seats and the reveal are built by pure functions in `lib/game-view-model.ts`. "My turn" is computed once. The hooks export `GameState` and `WaitingRoomState` for their screens.
- `useGame` and `useWaitingRoom` share `useSeatNames`, `useForgetWhenOver`, `useLeaveTable` and `usePendingMove`. The waiting room gets `useCopyInvite` and a pure, table-tested `joinProblem`. `anyWorking` and `anyConfirming` in `hooks/use-action.ts` replace the long `a.working || b.working` chains in every screen hook.
- `lib/seat-layout.ts` owns the pot stacks, the phone layout query, `opponentSeats`, `bottomSeat` and the corner colours both boards draw.
- `GameSeat` takes `size: "full" | "compact" | "tight"` and `bidSide` instead of three booleans. Its held dice live in `useHeldDice`, and `BidPill`, `LostDie` and `SeatDice` have their own files.
- Each file holds one component: the 3D board (`board/scene/`), the flat board (`board/flat/`), the street backdrop (`components/shared/street-backdrop/`), the hero, the current bid, the round history and the first-game tips. The landing page's three small move pictures share `move-art.tsx`.
- Table events are read through types taken from the game's ABI (`lib/table-events.ts`), replacing three hand-written field readers and a `Record` cast.
- Query keys come from `features/table/queries.ts` and `features/chips/queries.ts`, starting with the feature name. `lib/contract-reads.ts` gives the chain-read refreshes names (`invalidateSeatReads`, `invalidateSeatReadsBesideTable`) and reads wagmi keys without casts.
- The table's class strings live in one cva file, `components/table-variants.ts`. The past game labels moved to `lib/past-game-labels.ts`.

## Removed

- The web copies of `sameAddress`, `MIN_PLAYERS`, `GAME_CLOCK_MS`, `WILD_FACE` and the die-to-face mapping.
- `screen-frame.ts`, `badge-styles.ts`, `history-slip.ts`, `seat-fill.ts` and `history-page/past-game-labels.ts`.
- `isNotTableRead` in `use-table.ts`, now in `lib/contract-reads.ts`.

## Verification

- New tests: `table-events`, `game-view-model`, `reveal-flow`, `join-problem`, `contract-reads`, `recent-blocks`, `past-game-labels`, `seat-layout` (opponents and bottom seat), `use-held-dice`, and the visitor view, guest removal, past game card and past game dialog components. All existing tests pass unchanged apart from inputs that now match the typed events and the new prop names.
- `pnpm preflight` passes with no warnings. The production build on port 3012 serves `/`, `/how-to-play`, `/fairness`, `/privacy` and `/sign-in`, and sends `/play`, `/table/1` and `/history` to sign-in.
- Not checked by hand in a signed-in game, with Google or with an own wallet.
