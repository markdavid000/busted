---
date: 2026-12-15
branch: fix/landing-demo-bubble
base: dev
scenario-impact: none
---

# The landing demo's bid bubbles stay on screen on narrower phones

On a phone held sideways, the right-hand player in the landing page's demo table (Femi) could have their bid bubble cut off at the edge of the screen on phones around 750 points wide. The right seat now keeps room for its bubble, as the left seat already did.

## Changes

- The demo table keeps `phone:pr-9` on the right seat as well as the left, so a bid bubble beside the picture never runs past the screen edge.

## Removed

- Nothing.

## Verification

- A new test, red before the fix and green after, checks the right seat keeps room for its bubble on a phone held sideways. 1,404 web tests pass.
- Checked in the iPhone 17 simulator at 750 points wide through a demo round: every bubble ends inside the screen (the furthest edge at 742). The iPhone SE held upright was already fine and still is.
