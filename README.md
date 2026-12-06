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

No personal data is sent or persisted by the app. Google Fonts is optional; system font fallbacks work offline. No analytics, accounts or affiliate links.
