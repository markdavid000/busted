---
date: 2026-12-15
branch: fix/lobby-scroll
base: dev
scenario-impact: none
---

# The lobby scrolls on short phone screens

On a phone held sideways with a short screen, such as the iPhone SE or a phone with its browser bars showing, the lobby's card was squeezed to the height of the screen and cut off its own bottom: the table link box, Find table and the card's lower border. Nothing could be scrolled, so they were out of reach. The card now keeps its full height on a phone, and the lobby scrolls to show the rest.

## Changes

- The lobby's card keeps `phone:shrink-0`, so it can no longer shrink below its content inside the lobby's scroll area.

## Removed

- Nothing.

## Verification

- A new test, red before the fix and green after, checks the lobby card keeps its full height on a phone held sideways.
- Checked in the iPhone SE simulator held sideways (667 by 311): before, the card showed 239 of its 268 points and nothing scrolled; after, the lobby scrolls by 29 points and the whole card, Find table included, comes into view.
- The iPhone 17 held sideways, where the lobby already fit, is unchanged. Desktop and tablets are unchanged.
- The welcome screen already scrolls inside its card on the iPhone SE (by 23 points, down to Save and get 100 chips), so it needed no change.
