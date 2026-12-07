---
date: 2026-12-07
branch: feat/brand-logo
base: dev
scenario-impact: none
---

# Busted gets a red die logo

The red die from the browser tab icon is now the game's mark. It sits beside the name in every header, the dice that spin while something loads are red with cream pips, and the picture shown when someone shares a link has a 3D red die and the game's own fonts.

## Changes

- **Logo:** a shared `BrandLogo` shows a small red five-pip die beside the name in Irish Grover. The play screen header and the public header use it; the link still reads as the game's name, and the die is hidden from screen readers.
- **Dice that spin:** `DieFace` takes a `tone` (`cowrie`, the default, or `brand`). The tumbling die on the landing, sign-in, welcome and loading screens and the spinner inside action buttons use the red tone. The spinner has a thin cream ring so it still shows on red buttons. Dice in play, bids and the landing illustrations keep their cowrie look.
- **Theme tokens:** `--brand-die`, `--brand-die-edge` and `--brand-pip` in both themes. The contrast test now checks that the pips stand out from the die and the die from the page and cards (3:1, WCAG non-text contrast).
- **Share picture:** the wordmark uses Irish Grover and the tagline Nunito Bold, read from `apps/web/assets/fonts/`. The four flat dice are replaced by a 3D red die drawn as an SVG: five pips on the front, three on the lighter top and one on the darker side.
- **Brand colours in one place:** `config/brand.ts` holds the brand colours and the five-pip layout. `icon.tsx` and `apple-icon.tsx` share one renderer, and the share picture uses the same colours.
- **Fonts:** `IrishGrover-Regular.ttf` (Apache 2.0, from google/fonts) and `Nunito-Bold.ttf` (SIL Open Font License, static weight 700 from Google Fonts), each with its licence file.

## Removed

- The repeated pip lists and hard-coded colours in `icon.tsx`, `apple-icon.tsx` and `opengraph-image.tsx`.
- The plain-text name links in both headers.

## Verification

- Tests: the brand logo's accessible name and link, the die tones, the play header's logo link, and the new contrast pairs in both themes.
- The production build prerenders `/opengraph-image`, `/icon` and `/apple-icon`, and the font files are traced into the share picture route. All three were fetched from `next start` and checked by eye.
- Checked in the browser: the logo in the public header and the red tumbling die on the landing page.
- `pnpm preflight` passes.
