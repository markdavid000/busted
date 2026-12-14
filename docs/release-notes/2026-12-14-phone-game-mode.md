---
date: 2026-12-14
branch: fix/mobile-landscape
base: dev
scenario-impact: needs_automation
---

# Busted feels like a mobile game on a phone held sideways

On a phone held sideways, every screen now has a game layout instead of a squeezed website: a slim top bar, the main thing filling the screen, buttons and text sized for thumbs, and everything else behind a Menu button that slides a panel in from the right. From sign-in onward, a phone held upright shows a card in Busted's own style asking the player to turn it. Computers and tablets look exactly as before.

## Changes

- Two Tailwind variants, `phone` (a touchscreen held sideways, under 500 points tall) and `phone-upright` (a touchscreen held upright, under 500 points wide), with their queries in `config/phone.ts`. A server test checks the CSS and the config agree.
- The turn card ("Abeg, turn your phone sideways") on every sign-in and game screen.
- A shared `MenuSheet`: night mode, sounds, music, settings, game tips, How to play, Why it's fair, Privacy and the Zama disclaimer.
- Every dialog opens as a side panel from the right on a phone held sideways, with tighter padding.
- Phone sizes for every raised button, the slim app header, safe-area padding and `viewportFit: "cover"`.
- Landing: a title screen beside the live demo table; the demo keeps its four seats around a bigger board, with compact seats and the player's own dice the same size as the hidden ones. Upright, the information box no longer sticks over the page, swipes pass through the demo, and the page scrolls.
- Sign-in, welcome, lobby, waiting room, game table and results laid out in two panels; the game keeps the bid controls in a fixed column on the right.
- `GameSeat` gains a `layout` prop (`stacked`, `row`, `centered`); `LearnLinks` gains `tileSize` and `withPrivacy`; `TipsButton` and `TurnBanner` take a `className`.

## Removed

- The first-pass phone classes from this branch's first commit, replaced screen by screen.

## Verification

- New tests: the variant queries, the turn card, the menu sheet (opens, holds every control and link, closes on Escape and returns focus), the app header, the hero, the sign-in scene, the welcome form, the lobby, the demo dice size, the game view seats and the results layout. 1,400 web tests pass, and `pnpm preflight` passes, including the production build and smoke test.
- Checked in the iPhone 17 simulator (iOS 26.5) held sideways and upright: landing (upright and sideways, through a whole demo round), sign-in, signing in with a Privy test account, welcome, saving a profile, the lobby and the Create a table panel, the first-game tips, the waiting room, a full game against the computer (calling a bluff, the reveal panel, the next round) and the results.
- Desktop screenshots of landing, sign-in, how to play, fairness and privacy at 1440 x 900 and 1280 x 720 match the screenshots taken before the change; the only differences are the demo animation's timing and the Next.js development badge, which also differ between two runs before the change.
- Not checked: an iPhone SE sized screen, a real Android phone, the on-screen keyboard (the simulator does not show it under automation), a table of three or four players, and signing in with Google or an own wallet on a phone.
