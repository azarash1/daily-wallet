# Daily Wallet

A daily-allowance budget app. Every day adds your budget, spending subtracts, and leftovers carry over.

## Put it on your iPhone

1. Open `https://azarash1.github.io/daily-wallet/` in Safari.
2. Tap Share, then Add to Home Screen. Keep "Open as Web App" on.
3. Open it from the Home Screen icon and set it up there. The Home Screen app keeps its own data, separate from Safari.

After the first launch it also opens with no connection.

## Your data

- Data is stored on the device, inside the Home Screen app. Removing the icon deletes it.
- Settings has "Back up data" (saves a file you can keep in Files or iCloud Drive) and "Restore from backup".
- Receipt scanning and sync only work in the claude.ai version for now. See `CLAUDE.md` for how to replace them.

## Update the hosted app

Upload the changed files to the GitHub repo (Add file, then Upload files). The site is served by GitHub Pages from the `main` branch. The app picks up a new version the next time it's opened online.

Files the site needs: `index.html`, `sw.js`, `manifest.webmanifest`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`.

## Run it on your Mac

It's a single HTML page with no build step. For a quick look, open `index.html` in a browser. To run the tests, see Testing in `CLAUDE.md`.
