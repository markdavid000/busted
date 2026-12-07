---
date: 2026-12-07
branch: docs/domain-busted-dice
base: dev
scenario-impact: none
---

# The game moves to busted-dice.vercel.app

The live game now lives at **https://busted-dice.vercel.app**. The old addresses `busted-game.vercel.app` and `bluffdice.vercel.app` send players there with a permanent redirect. Staging stays at `busted-game-staging.vercel.app`.

## Changes

- **Docs:** the README and the deploy checklist point at the new address.
- **Tests:** the site address and robots tests use the new address as their sample production domain.
- **Services, changed in their dashboards:**
  - Vercel: `busted-dice.vercel.app` is the production domain;
  - Fly.io: `ALLOWED_ORIGINS` on `busted-computer` allows it;
  - Privy: it is an allowed origin;
  - Google: the home page, privacy link and authorised domain use it;
  - Alchemy: the browser key allows it.

## Removed

- `busted-game.vercel.app` from the allowed origins on Fly.io and Privy, and from Google's authorised domains.
- `bluffdice.vercel.app` and `bluffdice-staging.vercel.app` from the Alchemy browser key.

## Verification

- `https://busted-dice.vercel.app` and `/privacy` answer 200, and both old addresses answer 308 to the new one.
- The computer service accepts requests from the new address and refuses the old one.
- `pnpm preflight` passes.
