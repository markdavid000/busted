# Make Busted feel like a mobile game on phones

- **Status:** Accepted
- **Technical version:** [ADR-2026-12-14-phone-game-mode.md](ADR-2026-12-14-phone-game-mode.md)

## What is the problem?

On a phone, Busted looks like a computer website squeezed onto a small screen. Held sideways, the page only has about a third of a laptop screen's height, and the headings, cards and links built for a laptop push the important parts, like the Play button, the sign-in buttons and the board, off the screen.

## What are we doing about it?

When someone holds a phone sideways, every screen switches to a game-style layout, like Whot or Ludo apps. There's a slim bar along the top, the main thing (the Play button, the sign-in buttons, the board) fills the screen, and everything is sized for thumbs. Things you don't need every second, like sound settings, the rules, history and invite links, go behind buttons that slide a panel in from the side.

Computers and tablets keep exactly the layout they have now. The new layout switches on only for a touch screen held sideways and shorter than 500 points, and no computer or tablet matches that.

The front page still works with the phone upright, so anyone can read about Busted first. From the sign-in screen onward, if the phone is upright, a card in Busted's own style (the patterned frame, the wooden look, a little phone tipping sideways) asks the player to turn it.

## What changes for people?

- Phone players get a screen that feels like a game: big clear buttons, nothing cut off, nothing to scroll past.
- Laptop and desktop players, including judges reviewing on a computer, see no change.
- It costs about a week of careful work, done one screen at a time, each checked in the iPhone simulator before it's merged.

## What could go wrong?

The main risk is a change leaking into the desktop layout by accident. We'll catch it by taking screenshots of every screen on a desktop-sized window before and after, and comparing them pixel by pixel. The second risk is the phone keyboard covering the name field on the welcome screen, so the field sits at the top of the screen and is tested with the keyboard open.
