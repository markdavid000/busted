# Let players install Busted like an app

- **Status:** Accepted
- **Technical version:** [ADR-2026-12-14-install-as-an-app.md](ADR-2026-12-14-install-as-an-app.md)

## What is the problem?

When you play Busted in a phone's browser, the browser's address bar and tabs take up to a quarter of the screen, right where the game needs room. Players also have to find the site again every time, instead of tapping an icon like any other game.

## What are we doing about it?

We make Busted installable from the browser, on Android and iPhone, without an app store. Once installed, it gets its own icon on the home screen and opens straight to the lobby, full screen, with no browser bars.

- **On Android**, an **Install the app** button asks the phone to install it, in one tap.
- **On iPhone**, Apple doesn't let websites show an install button, so the same button opens a short guide in Busted's style: tap Share, then tap Add to Home Screen.

Once Busted is installed, the button disappears.

## What changes for people?

- Phone players get the whole screen for the game and a real app icon.
- On iPhone, players sign in once more inside the installed app, because Apple keeps it separate from Safari. The guide tells them.
- Nothing changes on computers. It costs about a day of work and adds no new software packages.

## What could go wrong?

Sign-in inside an installed iPhone app is the main risk, because Apple handles some sign-in pop-ups differently there. We'll test Google and email sign-in inside the installed app in the iPhone simulator, and on Android, before it ships.
