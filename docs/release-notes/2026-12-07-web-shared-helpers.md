---
date: 2026-12-07
branch: refactor/web-shared-helpers
base: dev
scenario-impact: none
---

# The web app shares its helpers instead of repeating them

Players see the same game. Code that was written several times over now lives in one place each: the signed-in address, address matching, public reveals, stores, saved values, error states, working labels, routes and bid words. Two small things change on screen: the lobby waits while chips open instead of asking the player to show them, and a revealed value is retried every 2 seconds, as the engineering standards ask, instead of every 3.

## Changes

- **Address:** `useMyAddress` reads the signed-in address from Privy and narrows it with viem's `isAddress`, replacing 14 unchecked casts. `sameAddress` in `lib/address.ts` replaces every hand-written case-insensitive compare.
- **Public reveals:** `usePublicReveal` wraps the Zama public decrypt in `keepTrying`, with the deadline and retry interval defined once (30 seconds, every 2). The cash out, the table keeper and invite checks use it. `keepTrying` takes an `onRetry` callback so each retry is logged.
- **Pause:** one `pause` in `lib/pause.ts` replaces four copies.
- **Stores:** `createStore` in `lib/create-store.ts` and `useStore` in `hooks/use-store.ts` back the block clock, settings, heading to a table, left tables, the tips request, the computer call and signing out.
- **Saved values:** `readJson`, `writeJson` and `removeKey` in `lib/browser-storage.ts` back settings, the kept link fragment, pending cash outs, the remembered computer and remembered games. Every failure is still warned about.
- **Error state:** `ErrorState` and `RetryButton` in `components/shared/` replace the repeated problem text and Try again button. `actionCopy.tryAgain` and `actionCopy.confirmInWallet` are the only copies of those strings.
- **Working labels:** `useAction` returns `label`, and `workingLabel(confirmInWallet, working)` replaces the repeated wallet ternary.
- **Balances:** `toKnownBalance` in `lib/chips.ts` replaces three hand-built balances. The lobby now treats a loading balance as loading.
- **After a seat:** `useGoToNewSeat` replaces the two `seated` helpers.
- **Bid words:** `faceWord` and `bidWords` in `features/table/lib/face-words.ts` replace five copies of the face lookup.
- **Routes:** `config/routes.ts` names every page path once; `parseTableParam` reads the table page's number; the live game card uses `tablePath`.
- **Names:** `use-ensure-game-chain.ts`, `game-toaster.tsx`, `useTableRoundHistory`, `use-has-left-table.ts`, `use-is-seat-gone.ts`, `use-tips-requested.ts`, and the tips list in `features/table/lib/tips.ts`, so each file is named after its main export.
- **Types:** the board and music choices are narrowed with `isOneOf` instead of casts, and every component in `features/` and `components/shared/` types its props with a named `<Component>Props` interface.

## Removed

- `hooks/use-left-tables.ts`, `hooks/use-tips-request.ts` and `hooks/use-game-chain.ts` (replaced by the files above).
- `components/shared/notify.tsx` (renamed to `game-toaster.tsx`).
- The `tryAgain` and `confirmInWallet` keys in the chips, lobby, table and account copy, and `errorCopy.tryAgain`.
- The local `same`, `pause`, `seated`, `word`, `words` and `bidSentence` helpers and the three copies of the reveal constants.

## Verification

- New tests: `lib/address`, `useMyAddress`, `lib/pause`, `usePublicReveal`, `lib/create-store`, `useStore`, `lib/browser-storage`, `lib/left-tables`, `useHasLeftTable`, `useIsSeatGone`, `ErrorState`, `workingLabel` and `useAction`'s label, `toKnownBalance`, `useGoToNewSeat`, `faceWord` and `bidWords`, `parseTableParam`, `isOneOf`, `toGameEnding` and `useOpenTables`.
- Changed tests use real addresses where a fake one is no longer accepted as an address, and the lobby's after-seat refresh is now tested in `useGoToNewSeat`.
- `pnpm preflight` passes. The production build was started and the landing, how to play, fairness, privacy and sign-in pages answered 200, with the game pages redirecting to sign in.
