---
date: 2026-12-14
branch: fix/mobile-landscape
base: dev
scenario-impact: needs_automation
---

# Busted feels like a mobile game on a phone

On a phone held sideways, every screen now has a game layout instead of a squeezed website: a slim top bar, the main thing filling the screen, buttons and text sized for thumbs, and everything else behind a Menu button that slides a panel in from the right. The table is laid out for four players, small phones get smaller buttons only when space is tight, and the 3D board is drawn at the phone's full sharpness. From sign-in onward, a phone held upright shows a card in Busted's own style asking the player to turn it. Computers and tablets look exactly as before.

## Changes

- Two Tailwind variants, `phone` (a touchscreen held sideways, under 500 points tall) and `phone-upright` (a touchscreen held upright, under 500 points wide), with their queries in `config/phone.ts`, plus `NARROW_PHONE_QUERY` for phones under 720 points wide held sideways. A server test checks the CSS and the config agree.
- The turn card ("Abeg, turn your phone sideways") on every sign-in and game screen. It scrolls if a screen is too short for it.
- A shared `MenuSheet`: night mode, sounds, music, settings, game tips, How to play, Why it's fair, Privacy and the Zama disclaimer.
- Every dialog opens as a side panel from the right on a phone held sideways, with tighter padding and one scroll area (no scroll boxes inside panels).
- Phone sizes for every raised button, the slim app header and safe-area padding. The ADR planned `viewportFit: "cover"`; it was dropped, so Safari keeps every page clear of the notch on its own (the learn pages have no safe-area padding of their own), and the `env(safe-area-inset-*)` paddings fall back to their minimums. Screens scroll when their content does not fit and stay fixed when it does.
- Landing: a title screen beside the live demo table, with the four seats around a bigger board, compact seats, and the player's own dice the same size as the hidden ones. Upright, the page scrolls, the information box no longer sticks over it, swipes pass through the demo, and the tagline sits on one line.
- Sign-in, welcome, lobby, waiting room, game table and results laid out in two panels. On narrow phones the sign-in tagline moves under the title and the lobby rows shrink their text and icons (container queries) instead of wrapping or being cut.
- The table and waiting room seat four players: two each side of the board, names in full and cut with "…" only when they run out of room, remove badges on the pictures in the waiting room, and the app header hidden during play so the game's own strip carries the Menu. The strip's round, bid and time badges, the bid bubbles, the face picker and the stepper are smaller. Narrow phones stack each seat's picture, name and dice so the board keeps its size.
- The 3D board draws at up to 3x on phones (it stays at 1.5x on laptops and tablets), so it is sharp on phone screens.
- Toasts on phones drop the pattern strip and tighten their padding, so a one-line message is one line tall.
- The loading die is centred on phones so it never clips under the header.
- `GameSeat` gains a `layout` prop (`stacked`, `row`, `centered`, `pile`); `LearnLinks` gains `tileSize` and `withPrivacy`; `TipsButton` and `TurnBanner` take a `className`.

## Removed

- The first-pass phone classes from this branch's first commit, replaced screen by screen.

## Verification

- New tests: the variant queries, the turn card, the menu sheet (opens, holds every control and link, closes on Escape and returns focus), the app header, the hero, the sign-in scene, the welcome form, the lobby, the demo dice size, the game view seats (wide and narrow phones), the board's sharpness on phones, and the results layout. 1,402 web tests pass, and `pnpm preflight` passes, including the production build and smoke test.
- Checked in the iPhone 17 and iPhone SE (3rd generation) simulators, iOS 26.5, held sideways and upright: landing through a whole demo round, the Menu, sign-in and signing in with a Privy test account, welcome and saving a profile, the lobby and every lobby panel scrolled to its last button, the first-game tips, the waiting room, a full game against the computer (raising, calling a bluff, the reveal panel, the next round, leaving) and the results.
- Three and four players checked with a local, uncommitted preview page rendering the real game, waiting room, reveal and results components with fake seats, on both simulators.
- Checked on a real phone through the branch's Vercel preview.
- Desktop unchanged, checked three ways: (1) every changed class outside `phone:` or `phone-upright:` was reviewed by hand, which caught one desktop change (the compact seats' own dice in browser windows under 640 pixels), now fixed with a red-then-green test; (2) 24 desktop screenshots at 1440 x 900 and 1280 x 720, of `dev` and of this branch, covering landing, sign-in, how to play, fairness, privacy and, through a local test page, the header, the game with three and four players, the waiting room, the reveal and the results, match pixel for pixel, apart from page-load timing that also differs between runs of `dev` itself; (3) the sign-in page's live state (controls, theme, buttons, errors) read back identical on both.
- Not checked: a real four-player game (the computer only joins two-player tables), the on-screen keyboard on the welcome screen (the simulator does not show it under automation), touch scrolling under automation (scrolling was checked by script and by hand on a real phone), and signing in with Google or an own wallet on a phone.
