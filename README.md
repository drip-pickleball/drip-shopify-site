# DRIP Pickleball Shopify theme

Storefront theme for DRIP Pickleball, rebranded from the previous Apex theme. Product catalog migration is out of scope for this repo.

## Structure

Standard Shopify theme layout: `assets/`, `config/`, `layout/`, `locales/`, `sections/`, `snippets/`, `templates/`. Keep everything else (exports, source images, backups) outside the repo, because Shopify syncs this repo directly as a theme.

## Logo

- `assets/drip-logo-full.svg` — full wordmark
- `assets/drip-logo-short.svg` — short mark
- `snippets/drip-logo.liquid` — renders either variant

## Deployment

This repo is connected to Shopify through the GitHub integration. Pushes to `main` sync to the connected theme, so check changes before pushing.
