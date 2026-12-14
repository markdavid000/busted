# ADR-2026-12-14: Install Busted as an app

- **Status:** Proposed
- **Approved by:** (name, date; filled in by the maintainer)
- **Companion:** [ADR-2026-12-14-install-as-an-app-for-dummies.md](ADR-2026-12-14-install-as-an-app-for-dummies.md)
- **Builds on:** [Phone game mode](ADR-2026-12-14-phone-game-mode.md)

## Context

With a phone held sideways, the browser's own bars take 60 to 100 of the 402 points of height on an iPhone 17 (simulator, 2026-12-14). That's up to a quarter of the screen, on the screen where the game needs height most. The owner wants Busted installable from the browser and opened like an app, on both Android and iOS.

What each platform does today:

- **Android (Chrome, Samsung Internet, Edge):** a site with a web app manifest can be installed. The browser fires `beforeinstallprompt`, so the app can offer its own **Install** button. An installed app can open full screen (`display: "fullscreen"`) and lock to landscape (`orientation: "landscape"`).
- **iOS and iPadOS (Safari, and every iOS browser, since they all use WebKit):** there is no install event and no install button a site can trigger. The player taps **Share**, then **Add to Home Screen**. The installed app opens without Safari's bars (`display: "standalone"`; WebKit treats `fullscreen` as `standalone`). WebKit ignores `orientation`, so the turn card from the phone game mode ADR still covers an upright phone.
- Next.js has built-in manifest support (`app/manifest.ts`, Next.js guide "Progressive Web Apps"). Install prompts no longer need offline support or a service worker.
- An installed iOS web app keeps its own storage, separate from Safari, so a player signs in once more inside the installed app. Privy's Google and email sign-in have to be checked there (see Verification).

## Options considered

### Option A: manifest only

Add `app/manifest.ts` and icons. Android shows its own install banner, and iOS players have to know about Add to Home Screen themselves. Cheap, but most iOS players will never find it.

### Option B: manifest, plus an install button and an iOS guide

Option A, plus an **Install the app** button in the phone menu and on the landing page. On Android it calls the saved `beforeinstallprompt` event. On iOS it opens a short, branded sheet showing the two taps (Share, then Add to Home Screen) with the real iOS icons. Once the app is installed, or opened as an installed app, the button hides.

### Option C: Option B plus a service worker

Adds offline caching and push notifications. Busted can't be played offline (every move is on the network), and push notifications are a separate feature nobody has asked for. Not now.

## Decision

Option B.

- **`app/manifest.ts`:** name "Busted", short name "Busted", `id` and `scope` "/", `start_url` "/play" (anyone not signed in is sent to sign-in by the existing route protection), `display: "fullscreen"` with `display_override: ["fullscreen", "standalone"]`, `orientation: "landscape"`, and background and theme colours from the night palette.
- **Icons:** 192 and 512 pixel PNGs, plus a 512 pixel maskable icon with the die inside the safe zone, drawn from the existing brand cube. The existing `apple-icon.tsx` already covers the iOS home screen icon.
- **iOS metadata:** `appleWebApp: { capable: true, title: "Busted", statusBarStyle: "black-translucent" }`, so the installed app draws under the status bar, with safe-area padding from the phone game mode.
- **`useInstallApp` hook** in `src/hooks/` (the landing page and the menu sheet both use it). It returns one status union: `installed`, `can-prompt`, `ios-guide` or `unavailable`. It reads `display-mode` media queries through `useSyncExternalStore`, and keeps the `beforeinstallprompt` event from a listener added in the hook's effect, with cleanup.
- **Install button and iOS guide** in `components/shared/`, using the phone game mode's side sheet. Wording lives in `copy.ts` and follows plain language: "Install the app", "Tap Share, then Add to Home Screen".
- **Security headers:** the manifest is same-origin, and the only CSP directive today is `frame-ancestors 'none'`, so nothing changes.

## Diagram

```
Android Chrome                          iOS Safari
──────────────                          ──────────
page loads, manifest found              page loads, manifest found
beforeinstallprompt ─► hook keeps it    (no event)
[Install the app] ─► prompt()           [Install the app] ─► guide sheet:
   accepted ─► appinstalled                 1. tap Share
                                            2. tap Add to Home Screen
home screen icon ─► opens /play          home screen icon ─► opens /play
full screen, locked landscape            standalone, no Safari bars,
                                         turn card if held upright
```

## Consequences

- Installed players get the whole screen: about 402 points of height instead of 300 to 340 on an iPhone 17 sideways, and no browser bars on Android.
- Busted gets a home screen icon on both platforms, like an app, without an app store.
- On iOS, players sign in again inside the installed app, because it has its own storage. The guide sheet says so.
- New files: `app/manifest.ts`, three icon PNGs, the hook, the button and the guide sheet, with tests. No new packages.
- The live site's domains already serve over HTTPS, which installing requires. Privy's allowed origins don't change, because the installed app runs on the same domain.

## Verification

- Chrome's Application panel shows the manifest as installable, with no errors.
- On the Android emulator: the Install button prompts, the app installs, opens full screen at `/play` and stays landscape.
- In the iPhone simulator: the guide sheet appears, Add to Home Screen works, and the installed app opens without Safari's bars at `/play`. Sign-in with Google and email works inside it.
- Hook tests for each status, including the event arriving after first render, and `appinstalled` hiding the button.
- `pnpm preflight` clean.
