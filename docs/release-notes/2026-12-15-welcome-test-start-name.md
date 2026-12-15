---
date: 2026-12-15
branch: fix/lobby-scroll
base: dev
scenario-impact: none
---

# The welcome screen's "nickname taken" test no longer fails at random

The test that checks the "That nickname is taken. Try another." message failed once in CI (on #164) by seeing the message twice. The welcome screen starts with a random suggested nickname, and the tests use "Brave Otter" as the taken name. When the random suggestion happened to be Brave Otter (1 in 1,600), the message fired once when the screen opened and again after the player typed. Players were never affected: the same toast replaces itself, so they see one message.

## Changes

- The "a nickname someone else has" tests start from a fixed suggestion, Bright Tortoise, instead of a random one, and restore the random number source afterwards.

## Removed

- Nothing.

## Verification

- Forcing the start name to Brave Otter reproduced the CI failure exactly: two messages instead of one.
- With the fixed start name the account tests pass five runs out of five.
