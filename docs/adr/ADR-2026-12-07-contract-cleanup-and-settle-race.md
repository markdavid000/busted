# ADR-2026-12-07: Contract cleanup and the computer's settle race

- **Status:** Approved
- **Approved by:** markdavid000, 2026-12-07
- **Companion:** [ADR-2026-12-07-contract-cleanup-and-settle-race-for-dummies.md](ADR-2026-12-07-contract-cleanup-and-settle-race-for-dummies.md)

## Context

A code review on 2026-12-07 found two kinds of leftover work that need a contract upgrade or a change to how the computer plays.

**1. Dead code in the deployed `ChipFaucet` (1.2.0).**

- `setAvatarImage(string)` lets a player save a picture link as their face. Uploaded pictures were cut from the game, and no app calls the function. It brings with it the `InvalidAvatarImage` error and `AvatarRules.isValidImage` / `MAX_IMAGE_LENGTH`.
- `reserveExistingNicknames(address[])` was a one-off, owner-only migration. It ran on 2026-11-16 when unique nicknames shipped. Its task was removed in #135, and it brings with it the `NicknameReserved` event.
- `CLAIM_CHIPS = 100 * 1e6` writes out the chip unit that `TableRules.CHIP_UNIT` already holds.

Directive 6 says replaced code goes. A deployed function nobody should call is also attack surface.

**2. Repeated code in `Bluff` (1.5.0, 775 lines).** Nothing here is a bug, but the same checks are written out many times, which makes the contract harder to read and larger than it needs to be. It is built with 50 optimizer runs to stay under the 24 KB limit.

- "Only the host" is checked in `startTable` and `removeUnready`.
- "Only the player whose turn it is" is checked in `placeBid` and `callBluff`.
- "The deadline has passed" is checked in `cancelTable`, `cancelVerification`, `claimTimeout` and `cancelStuckReveal`.
- `uint64(block.timestamp) + TableRules.X` appears 7 times.
- `cancelTable` and `cancelVerification` differ only in the status they expect.
- `_removeSeat` repeats the seat search that `_seatIndex` already does.
- Decrypted values are read by slicing 32-byte words by hand in two places.
- `BidRules` has both `MAX_FACE` (uint8 6) and `FACES` (uint16 6) for the same number.
- `openTables(offset, limit)` computes `offset + limit`, which overflows and reverts for a huge `limit`. It is a view, so nothing is at risk, but the call should not panic.

**3. The computer wastes gas settling reveals it can't win.** When a bluff is called, the reveal needs one transaction, `settleReveal`, carrying Zama's decryption proof. Any player at the table may send it. The human's browser and the computer both try, staggered by seat: the first active seat after 0 s, the next after 8 s (`KEEPER_STAGGER_MS`). But the proof takes 5 to 45 s to arrive, which swallows the 8-second stagger. Both sides end up sending as soon as their proof arrives. The loser's transaction reverts with `WrongStatus`. On 2026-12-07 the computer lost 3 such races, at about 65,000 gas each, from a wallet holding about 0.02 ETH. #133 added a check against the newest block before sending, which catches the cases where the other side settled a block or more earlier. It can't catch two transactions landing in the same block.

## Options considered

### Option A: Leave the contracts alone and accept the wasted gas

- **Gives:** no deploy risk.
- **Costs:** the dead functions stay live, the duplication stays for judges to read, and the computer's wallets drain a little faster.

### Option B: Small, behaviour-preserving cleanup, plus a post-proof stagger in the computer (chosen)

**`ChipFaucet` 1.3.0:**

- Remove `setAvatarImage`, `InvalidAvatarImage`, `AvatarRules.isValidImage` and `MAX_IMAGE_LENGTH`.
- Remove `reserveExistingNicknames` and `NicknameReserved`.
- Write `CLAIM_CHIPS` as `100 * TableRules.CHIP_UNIT`. The value is unchanged: 100,000,000.
- **Kept as is:** `avatarOf(player)` keeps its `(uint8 preset, string image)` return, so the live website and the computer, which both read it, need no change at the same moment. The `avatarImages` mapping stays in storage, because ERC-7201 structs only grow. It becomes write-never: `setAvatar` already clears it, and anything a player saved before keeps reading back exactly as now.

**`Bluff` 1.6.0:** only internal refactors. Every external function keeps its name, inputs, outputs, errors, events and the order they happen in. No storage field is added, removed or reordered.

- Private helpers `_requireHost`, `_requireTurn`, `_requireDeadlinePassed` and `_deadlineAfter` replace the copied checks.
- One `_cancelExpired($, id, status)` serves both `cancelTable` and `cancelVerification`. Both keep their own external function and `nonReentrant`.
- `_removeSeat` uses `_seatIndex`.
- One private `_word(clearValues, i)` reads decrypted values.
- `BidRules` keeps one face constant. The other becomes a cast of it.
- `openTables` clamps `limit` so it never overflows. Results for every input that works today stay the same.

**Not touched:**

- `BluffCashier` and `BluffInvites`: their duplicates are style-only, and not worth two more upgrades.
- The shared upgradeable base contract the review suggested: changing inheritance on all four live proxies is the riskiest kind of upgrade for a cosmetic gain.
- Pragmas.
- Every storage namespace.

**The computer** (`apps/bot`):

- After it has the proof for `settleReveal` or `confirmSeats`, it waits its own seat stagger again, counted from the moment the proof arrived.
- It then re-checks the table at the newest block and sends only if the action is still due.
- The first keeper in seat order, usually the human host, is not delayed at all.
- If the human's browser has gone away, the computer still settles, just up to 8 s later. That is well inside the 10-minute stuck-reveal limit.
- No contract change is needed for this.

### Option C: Redesign who settles reveals (for example, only the caller may settle)

- **Gives:** removes the race completely.
- **Costs:** a game-rule change, a new revert path, and a stuck game when the caller closes their tab. Too much for the gain this close to submission.

## Decision

Option B.

- Upgrade `ChipFaucet` to 1.3.0 and `Bluff` to 1.6.0 with the changes above, and nothing else.
- Change the computer to wait its stagger after the proof and re-check before settling.
- `BluffCashier`, `BluffInvites`, every storage layout and every external interface used by the apps stay exactly as they are.

## Diagram

```
call bluff ──► Bluff: status = Revealing
                   │
     ┌─────────────┴──────────────┐
human browser (seat 0)      computer (seat 1)
 wait for proof              wait for proof
 send settleReveal ───┐      wait 8 s more  (new)
                      │      re-check at newest block
                      ▼        ├─ already settled → skip, no gas
               Bluff: settled  └─ still due → send settleReveal
```

## Consequences

**Better:**

- Two dead functions and their error, event and library code leave the live faucet.
- `Bluff` reads shorter with one copy of each check, and its bytecode should shrink.
- The computer stops paying for most lost races.

**Worse or costs more:**

- Two public upgrade transactions on Sepolia.
- The computer settles up to 8 s later when it is the one that settles.

**Removed:**

- In the contracts: `setAvatarImage`, `reserveExistingNicknames`, `InvalidAvatarImage`, `NicknameReserved` and `AvatarRules.isValidImage` / `MAX_IMAGE_LENGTH`.
- Their tests, and their mentions in `docs/contracts.md`.
- The `InvalidAvatarImage` message in the web app's `lib/copy.ts` error map, which can no longer happen.

**Packages:** none added or removed.

## Verification

- **Red, then green for the computer:** a seat-runner test where the other player settles during the post-proof wait fails first. After the fix it passes, with no transaction sent.
- **Contract tests:**
  - All existing `Bluff` and `ChipFaucet` tests pass unchanged, apart from deleting the tests of the removed functions.
  - A new test proves `openTables` with a maximal `limit` returns the full list instead of panicking.
  - Every revert path keeps its test.
  - The confidentiality tests stay green.
- **Layout and size:**
  - `validate-layout` against the deployed Sepolia implementations passes for both contracts.
  - The upgrade-safety CI job passes.
  - The `Bluff` bytecode size is recorded before and after.
- **ABI:** the ABI diff of both contracts shows only the listed removals (`ChipFaucet`) and nothing at all (`Bluff`, apart from `version()` returning a new string).
- **Sepolia:**
  - Upgrade with `upgrade:sepolia`.
  - Confirm `version()` returns 1.3.0 and 1.6.0.
  - Play a full game against the computer on the live site: create, bid, call bluff, settle, finish.
  - Claim chips and change name and face.
  - Watch the computer's logs for `already settled` instead of failed settles.
