---
date: 2026-12-07
branch: fix/zama-disclaimer
base: dev
scenario-impact: none
---

# The required disclaimer is shown in the game and the README

The Zama Developer Program's submission guidelines ask every project to show this sentence in the app and in the README, word for word: "This project is not audited, endorsed or operated by Zama. Use at your own risk." Players now see it in small print on the landing page, the lobby, the sign-in screen and the How to play, Why it's fair and Privacy pages.

## Changes

- New `components/shared/disclaimer.tsx`, with its text in `sharedCopy.disclaimer`. It is shown:
  - under the Privacy link in `LearnLinks`, on the landing page and the lobby;
  - under the Privacy link on the sign-in panel;
  - at the foot of the learn layout, on How to play, Why it's fair and Privacy.
- The README disclaimer now uses the exact wording. The note about practice chips moves to its own line.
- The README's deployed-contracts table shows the current versions: `Bluff` 1.6.0 and `ChipFaucet` 1.3.0.

## Removed

- Nothing.

## Verification

- `disclaimer.test.tsx` failed before the component existed and checks the exact sentence.
- The shared, account, landing and lobby test suites pass.
- `pnpm preflight` passes.
