# Tidying the game's contracts and stopping the computer wasting gas

- **Status:** Approved
- **Technical version:** [ADR-2026-12-07-contract-cleanup-and-settle-race.md](ADR-2026-12-07-contract-cleanup-and-settle-race.md)

## What is the problem?

The game's rules live in programs on the blockchain called contracts. Two things need tidying.

**Leftover buttons nobody uses.** The contract that hands out free chips still has two functions that nobody should press any more:

- one for uploading a profile picture, a feature we removed;
- one we used once, on 16 November, to protect players' existing nicknames.

**The same check written many times.** The main game contract writes the same checks several times over, such as "is it your turn?" and "has the deadline passed?". That works, but it is harder for judges to read.

**The computer pays for moves it can't win.** When someone calls a bluff, one transaction must reveal everyone's dice. Both the human's browser and the computer try to send it, and only the first one counts. The second one fails, but it still costs a little gas. Gas is the small fee every blockchain action costs. Today the computer lost three of these races.

## What are we doing about it?

**The chips contract:** we remove the two unused functions and nothing else. Reading a player's name and face works exactly as before, so the website doesn't need to change at the same time.

**The game contract:** we tidy it so each check is written once. Every move works exactly as before, with the same results and the same error messages. No saved data is touched.

**The computer:** when it's ready to reveal the dice, it now waits a few seconds and looks again. If the human already revealed them, it does nothing and pays nothing.

We do not change the payments contract, the invites contract, or anything players have saved.

## What changes for people?

**Players:** nothing visible. Games play the same, names and faces stay, and chips stay.

**The computer:** spends less gas. When it is the one revealing, the reveal can come up to 8 seconds later.

**The team:**

- Two public upgrade transactions on the test network.
- About half a day of work.
- One full test game afterwards.

## What could go wrong?

**A slip in the game contract could break a move.** To catch it:

- every existing test must still pass;
- an automatic check confirms that the stored data's layout is unchanged;
- a comparison shows the outside of the contract is identical;
- we play a full game on the live site straight after the upgrade.

If anything is wrong, we can switch the contract back to the previous version in one transaction.
