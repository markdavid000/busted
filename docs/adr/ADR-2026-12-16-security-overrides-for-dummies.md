# Fix the security warnings on Busted's building blocks, in plain English

- **Status:** Accepted
- **Technical version:** [ADR-2026-12-16-security-overrides.md](ADR-2026-12-16-security-overrides.md)

## What is the problem?

Busted is built from hundreds of ready-made software parts, and those parts use parts of their own. GitHub warns us when one of those deeper parts has a known security flaw. There are 48 warnings. Almost all are in the tools we use on our own computers to build and test the game's contracts, which players never touch. A few are in parts that do reach players' browsers or the computer player.

## What are we doing about it?

We tell the package installer: "whenever any part asks for a flawed version of these 15 parts, give it the fixed version instead." That clears 45 of the 48 warnings. We tried it first and checked that the game, its contracts and all the tests still work exactly as before.

## What changes for people?

Nothing visible. Players see the same game. The building and testing tools behave the same.

## What could go wrong?

A tool could misbehave with a newer part it wasn't written for. Every test, the contract coverage check and the full build passed with the fixed parts, and the same checks run on every future change.

Three warnings stay. One part has never had a fix published, and it's only in our own tools. The other two need their makers (WalletConnect and Coinbase, used by our sign-in provider) to update; they'll clear when they do.
