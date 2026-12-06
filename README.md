# Cardwise · card-rewards

A phone-first, dependency-free static site for a Chase Freedom Flex + Discover it Cash Back wallet.

## Pages

- `index.html`: Q4 2026 bonus categories, everyday rates, activation/cap guidance and an interactive checkout comparison.
- `picker.html`: estimates the incremental yearly rewards from adding one of three no-annual-fee cards. Includes independent Amex category caps, issuer sources and explicit modeling assumptions.

## Development

Use Node.js 22 or later. There are no packages to install.

```sh
npm test
npm run build
python3 -m http.server 8000 --directory dist
```

GitHub Actions runs tests and validates local links on every PR. Merges to `main` publish `dist/` with GitHub Pages Actions. Configure Pages with `build_type: workflow` via the GitHub API. Set the custom domain to `cards.junyahonda.com` after DNS points to `junyahonda.github.io`; enforce HTTPS once the certificate is issued. Do not store tokens in the repository.

## Updating rates

Rates were checked December 6, 2026. Official issuer URLs appear in each page's source disclosures. The public Discover calendar failed to render its category list; Q4 categories were cross-checked with NerdWallet and The Points Guy. Discover is assumed to be the rotating-category **Discover it Cash Back** product, not Discover it Chrome or Miles.

Update the quarter, deadlines, visible category labels, `rewards.js` date boundaries and tests together. Once Q4 expires, the dashboard displays an archive warning and the calculator automatically disables old quarterly bonuses. The card picker uses regular year-round wallet rates, not a prediction of rotating categories; its disclosures explain why this can overstate incremental rewards.

## Phone and offline behavior

All links, source disclosures and bonus checkbox labels have at least 44px touch targets. The theme follows the device’s light/dark preference.

Completed valid picker edits are saved in localStorage on this device, never sent to a server. Leaving/reloading also saves a valid nonempty edit even while focused. “Reset to example” removes the saved amounts. Invalid or incomplete edits are marked next to their field and leave the pre-edit total/comparison visible, with an explicit notice; transient keystrokes do not overwrite saved estimates. A deliberately cleared field counts as zero once you finish editing or submit. Storage denial or corrupt saved data falls back to the example without blocking calculations.

After the first online visit finishes installing the service worker, both pages and their calculators can reload offline. A notice distinguishes saved pages from current issuer information. The manifest and 192px/512px icons support standalone home-screen installation in compatible browsers. Google Fonts is optional; system font fallbacks work offline.

When changing app-shell files, bump the cache version in `sw.js` and keep its file list in sync with `scripts/build.mjs`. Network responses are preferred to cached pages so rate updates remain fresh. Update the offline rate-check date in `site.js` alongside the visible dates when refreshing rates. No analytics, accounts or affiliate links.
