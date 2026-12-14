# ADR-2026-12-14: Phone game mode

- **Status:** Accepted
- **Approved by:** MarkDavid, 14th Dec 2026, in chat; the rotate card moved to start at sign-in
- **Companion:** [ADR-2026-12-14-phone-game-mode-for-dummies.md](ADR-2026-12-14-phone-game-mode-for-dummies.md)
- **Builds on:** [Look, feel and sound](ADR-2026-11-11-look-feel-and-sound.md)

## Context

On a phone, Busted looks like a desktop website squeezed into a small window. The owner's brief (2026-12-14): it should feel like a mobile game such as Whot or Ludo. The phone is held sideways, the game fills the screen, every text, avatar, die, button, card and input is sized for a phone, and anything not needed right now stays hidden until the button that opens it is tapped. This applies to every screen that does not sit well today: landing, sign-in, welcome (onboarding), lobby, waiting room and the game table. Desktop must not change.

Facts from the iPhone 17 simulator held sideways (874 x 402 points):

- Safari's address bar and tab bar take 60 to 100 points of the height. The page gets about **874 x 300 to 340 points**. On an iPhone SE it is about **667 x 320**.
- The Dynamic Island and the home indicator sit on the left, right and bottom edges, so content needs safe-area padding.
- Today every screen stacks a 76 point header, desktop-sized headings (60 to 96 px), cards and the learn links vertically, so the important part (the Play button, the sign-in buttons, the board) is cut off or pushed below the fold.
- A first pass (commit `c650d51` on this branch) shrank and reflowed the screens behind a `phone` CSS variant. It fits more on screen, but it is still a website layout, not a game layout.
- When the keyboard opens in landscape, iOS leaves about 120 points of page above it. The welcome screen's name field has to stay visible above it.
- The Zama disclaimer must stay visible in the app (commit `989ffa6`).

## Options considered

### Option A: keep shrinking the website layout

More `phone:` size tweaks on today's components. Cheap, but everything still competes for 320 points of height, and the screens keep their desktop structure (header, stacked cards, footer links).

### Option B: a separate mobile app

A native or React Native build. The real app feel, but a second codebase, app store review, and the Zama SDK and Privy would need re-integrating. Far too much for the benefit.

### Option C: a phone game mode inside the same web app

Same routes, same features, same hooks and contract code. On a phone held sideways, each screen switches to a game-style layout: a slim top bar, the main thing filling the screen, and everything secondary moved behind buttons that open side sheets. Desktop keeps today's layout because every change is behind one media query that desktop never matches.

## Decision

Option C.

### When phone mode applies

One custom Tailwind variant, `phone`, already added on this branch:

```css
@media (pointer: coarse) and (orientation: landscape) and (max-height: 500px);
```

A mouse or trackpad never matches `pointer: coarse`, and no desktop or tablet screen held sideways is under 500 points tall, so desktop and tablets keep today's layout exactly.

The landing page and the learn pages (how to play, why it's fair, privacy) keep working with the phone upright, so anyone can read about Busted before playing. From sign-in onward (sign-in, refresh, welcome, lobby, waiting room, game table, history), a phone held upright gets a full-screen **turn card**: a branded panel in the game's own look (the adire pattern frame, a wooden tile, a phone that tips over into landscape, and a short, warm line of copy), asking the player to turn the phone sideways. It disappears the moment the phone turns. It is shown by a second variant, `phone-upright`:

```css
@media (pointer: coarse) and (orientation: portrait) and (max-width: 500px);
```

### How it is built

- **CSS first.** Layout and size changes use `phone:` classes, so the server renders one page and there is no flash or layout jump on load. A piece of UI that exists only in phone mode (the menu button, a side sheet trigger) is rendered for everyone and shown with `hidden phone:flex`; a piece hidden in phone mode gets `phone:hidden`.
- **JavaScript only where the structure differs**, inside client components that already exist (the game view already picks its seat layout with `useMediaQuery`). One shared query string, `PHONE_GAME_QUERY`, lives in `src/config/` so the CSS variant and the hook agree.
- **Safe areas.** The root viewport sets `viewportFit: "cover"`, and phone mode pads with `env(safe-area-inset-*)`.

### The phone size scale

Sized to Apple's and Google's touch guidelines and to what Whot and Ludo-style games use:

| Element                    | Phone mode                                  |
| -------------------------- | ------------------------------------------- |
| Tap targets                | at least 44 x 44 points                     |
| Primary button             | 44 to 52 points tall, text 18 px            |
| Secondary and icon buttons | 40 to 44 points, icon 22 to 24 px           |
| Screen title               | 22 to 28 px                                 |
| Body text                  | 14 to 16 px; never under 12 px for labels   |
| Avatars at the table       | 40 to 48 px; 32 px in compact seats         |
| Top bar                    | 44 points, with a thin pattern edge         |
| Text inputs                | 44 points tall, 16 px text (stops iOS zoom) |

### What moves behind a button

| Today, always on screen                               | Phone mode                                                           |
| ----------------------------------------------------- | -------------------------------------------------------------------- |
| Header with logo, chips, Tips and player badge        | 44 point top bar: back or logo, chips pill, menu button              |
| Theme, sound, music and settings buttons              | Menu sheet                                                           |
| How to play, Why it's fair, Privacy links             | Menu sheet, and an info button on landing                            |
| The three "how it works" cards (landing, sign-in)     | Hidden; How to play covers them                                      |
| Lobby: chips choice, Create, Open tables, Watch, link | Main tiles on screen; chips as a compact picker; link in a sheet     |
| Waiting room: invite, call the computer back, leave   | Icon buttons with short labels in a dock                             |
| Game: history, tips, leave                            | Top bar buttons opening side sheets                                  |
| Zama disclaimer                                       | One small line at the bottom of landing and sign-in, and in the menu |

Dialogs in phone mode open as **side sheets from the right**, because a bottom sheet would cover most of a 320 point screen. It is the same shared `Dialog`, with a phone variant for position and size; focus trapping and returning are unchanged.

## Diagram

Each box is a phone held sideways, about 844 x 330 points of page.

```
LANDING
┌──────────────────────────────────────────────────────────────┐
│ [die] Busted                                     (i)  (menu) │
│ Roll in secret. Bid boldly.        ┌──────────────────────┐  │
│ Call out the liars.                │   demo table, live   │  │
│                                    │   dice and bids      │  │
│ [ PLAY ]  (How to play) (Fair?)    └──────────────────────┘  │
│ small: not audited, endorsed or operated by Zama             │
└──────────────────────────────────────────────────────────────┘

SIGN-IN
┌──────────────────────────────────────────────────────────────┐
│ (back)                                                (menu) │
│    [die]                       ┌──────────────────────────┐  │
│    Busted                      │ Sit down and play        │  │
│    Roll in secret...           │ [ Continue with Google ] │  │
│                                │ [ Continue with email  ] │  │
│                                │ I already have a wallet  │  │
│                                └──────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘

WELCOME (name field stays at the top, so the keyboard never covers it)
┌──────────────────────────────────────────────────────────────┐
│ Pick your face and name                                      │
│ ┌────────────────────┐  Name [______________] (shuffle)      │
│ │ (o)(o)(o)(o)(o)(o) │                                       │
│ │ (o)(o)(o)(o)(o)(o) │  [ START PLAYING ]                    │
│ └────────────────────┘                                       │
└──────────────────────────────────────────────────────────────┘

LOBBY
┌──────────────────────────────────────────────────────────────┐
│ [die]                              (420 chips) (Maki) (menu) │
│  ┌───────────────┐ ┌───────────────┐  Chips: [Free v]         │
│  │  QUICK PLAY   │ │ PLAY COMPUTER │  (+ Create)  (Open)      │
│  └───────────────┘ └───────────────┘  (Watch)    (Have a link)│
└──────────────────────────────────────────────────────────────┘

WAITING ROOM
┌──────────────────────────────────────────────────────────────┐
│ (back)  Table 1366...       closes in 09:40           (menu) │
│ (Baba)              Everyone is ready.                (You)  │
│ Computer            [ START THE GAME ]                Host   │
│ (invite) (call computer back) (leave)                        │
└──────────────────────────────────────────────────────────────┘

GAME TABLE
┌──────────────────────────────────────────────────────────────┐
│ (menu) Round 2 · 00:21           (history) (tips)  420 chips │
│ (Ada)  ┌──────────────────┐ (Kola)          Your turn        │
│ ? ?    │                  │ ? ?             [ BID   ]        │
│ (Femi) │      board       │ (You)           [ CALL BLUFF ]   │
│ ? ?    │                  │ 3 5 5           bid sheet opens  │
│        └──────────────────┘                 from the right   │
└──────────────────────────────────────────────────────────────┘
```

## Consequences

- Phones get a layout built for them, in line with the original brief in the look-and-feel ADR (feel like Ludo, Ayo and Whot; thumb-reach action dock).
- Desktop and tablets are unchanged: every rule is behind the `phone` variant or `PHONE_GAME_QUERY`.
- Some UI is in the page twice (for example the screen controls in the header and in the menu sheet), shown by CSS. It's a small amount of markup, in exchange for no flash on load.
- A new shared `MenuSheet` component in `components/shared/` and a phone variant of the shared `Dialog`. No new packages.
- The "Turn your phone sideways" card is new copy in `copy.ts`.
- The first pass in commit `c650d51` is reworked by this change, not kept beside it.
- Work is split into one pull request per screen, so each can be checked and merged on its own: shell and menu sheet, landing, sign-in, welcome, lobby, waiting room, game table.
- Out of scope, for a separate decision: installing Busted to the home screen as an app (a web app manifest), which would hide Safari's bars and give the full 402 points of height.

## Verification

- Every screen checked in the iPhone 17 and iPhone SE simulators held sideways, and upright for the rotate card: nothing cut off, every tap target at least 44 points, the name field visible with the keyboard open.
- Desktop unchanged: screenshots of landing, sign-in, how to play, lobby and the table at 1440 x 900 and 1280 x 720, before and after, compared pixel by pixel.
- Component tests for the menu sheet (opens, traps focus, returns focus, contains the controls and links) and the rotate card.
- `pnpm preflight` clean, then one full game against the computer on a phone held sideways, signed in with Google.
