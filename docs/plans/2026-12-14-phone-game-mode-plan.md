# Phone game mode: plan

## 1. Scope

Implements [ADR-2026-12-14-phone-game-mode](../adr/ADR-2026-12-14-phone-game-mode.md), accepted on 14 December 2026. Plan approved by MarkDavid in chat the same day, with the Pidgin "Abeg" opening on the turn card. Installing as an app is a separate ADR and a separate plan.

Every change is behind the `phone` variant (a touchscreen held sideways, under 500 points tall) or the `phone-upright` variant (a touchscreen held upright, under 500 points wide). Desktop and tablets render exactly as before.

Work lands as one pull request per step, in this order, each checked in the iPhone 17 and iPhone SE simulators:

| Step | Pull request                                                                        |
| ---- | ----------------------------------------------------------------------------------- |
| 1    | Foundations: variants, safe areas, turn card, side sheets, menu sheet, slim top bar |
| 2    | Landing                                                                             |
| 3    | Sign-in and refresh                                                                 |
| 4    | Welcome                                                                             |
| 5    | Lobby and history                                                                   |
| 6    | Waiting room                                                                        |
| 7    | Game table                                                                          |

## 2. Files

### Step 1

- `apps/web/src/config/phone.ts` (new): `PHONE_GAME_QUERY` and `PHONE_UPRIGHT_QUERY`, the one source for both media queries in TypeScript.
- `apps/web/src/app/globals.css`: the `phone` and `phone-upright` variants. A server test reads this file and checks both queries match `config/phone.ts`.
- `apps/web/src/app/layout.tsx`: `viewportFit: "cover"` on the viewport.
- `apps/web/src/components/shared/turn-card.tsx` (new): the branded turn card, a Server Component shown only by `phone-upright`.
- `apps/web/src/app/(auth)/layout.tsx`, `apps/web/src/app/(game)/layout.tsx`: render the turn card.
- `apps/web/src/components/ui/dialog.tsx`: in phone mode, `DialogContent` becomes a side sheet from the right.
- `apps/web/src/components/shared/menu-sheet.tsx` (new): a menu button that opens a side sheet with the screen controls, game tips, the learn links and the disclaimer.
- `apps/web/src/components/layout/app-header.tsx`: a 44 point top bar in phone mode; Tips and the screen controls move into the menu sheet.

### Steps 2 to 7

Each changes only that screen's feature components, by adding `phone:` classes and, where the ADR's sketch needs it, a phone-only trigger that opens a side sheet. The first-pass `phone:` classes from commit `c650d51` on each screen are replaced in that screen's step, not kept beside the new ones.

## 3. Interfaces

```ts
export const PHONE_GAME_QUERY =
  "(pointer: coarse) and (orientation: landscape) and (max-height: 500px)";
export const PHONE_UPRIGHT_QUERY =
  "(pointer: coarse) and (orientation: portrait) and (max-width: 500px)";

interface TurnCardProps {}

interface MenuSheetProps {
  className?: string;
}
```

`MenuSheet` takes no content props. It always holds the same things, so every screen's menu matches.

## 4. State

- The menu sheet's open state: `useState` inside `MenuSheet`, through the shared `Dialog`.
- The screen controls keep using `useScreenControls` and `useBoardSetting` unchanged.
- No contract reads or writes change, so no action status changes.

## 5. Wording

In `components/shared/copy.ts`:

| Key         | Text                                                                           |
| ----------- | ------------------------------------------------------------------------------ |
| `turnTitle` | Abeg, turn your phone sideways                                                 |
| `turnBody`  | The table needs the whole width. Turn your phone and we'll carry on from here. |
| `menu`      | Menu                                                                           |
| `closeMenu` | Close the menu                                                                 |

Plain language, no technical words, checked by `pnpm copy:check`.

## 6. Tests

- `config/phone` and `globals.css` agree (server test reading the CSS file).
- `TurnCard`: renders the title and body, is hidden by default and shown by the `phone-upright` variant (class check), and its phone art has a text alternative.
- `MenuSheet`: the button has an accessible name; pressing it opens a dialog titled Menu holding the screen controls group, the game tips button, the three learn links and the disclaimer; Escape closes it and returns focus to the button.
- `AppHeader`: the menu button is phone-only (`hidden phone:flex`) and the Tips button is hidden in phone mode (`phone:hidden`).
- Every existing test keeps passing unchanged, which shows the desktop markup is unchanged.
- Desktop screenshots of landing, sign-in, how to play, lobby and a table at 1440 x 900 and 1280 x 720, before and after each step, compared pixel by pixel.

## 7. UI

The sketches are in the ADR's diagram section. The turn card:

```
┌──────────────────────────────┐
│ ◎ H ‹ ◎ H ‹ ◎ H ‹ ◎ H ‹ ◎ H  │   adire pattern band
│                              │
│        ┌───┐                 │
│        │   │ ─►  ┌───────┐   │   phone tips over, on a loop
│        └───┘     └───────┘   │   (still in calm motion)
│                              │
│ Abeg, turn your phone sideways│   Irish Grover
│   The table needs the whole  │   Nunito
│   width. Turn your phone and │
│   we'll carry on from here.  │
│                              │
│        [die] Busted          │
│ ◎ H ‹ ◎ H ‹ ◎ H ‹ ◎ H ‹ ◎ H  │
└──────────────────────────────┘
```

## 8. Removal

- Commit `c650d51`'s first-pass `phone:` classes are replaced screen by screen in steps 2 to 7.
- No packages are added or removed.
