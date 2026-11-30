# HEPHZIBAH BEHULAH

Repository for the main website and its retained platform services.

## Active surfaces

- Main website: https://hephzibahbehulah.com/
- Cybersecurity workspace: https://cyber.hephzibahbehulah.com/
- Admin control: https://admin.hephzibahbehulah.com/admin (Cloudflare Access protected)
- Admin tools: https://admin.hephzibahbehulah.com/admin/tools/ (private)
- Admin Cyber OS: https://admin.hephzibahbehulah.com/admin/cyber-os/ (private)

The former VoltPro engineering suite, its six public workspaces, and `/tools` have been removed from this repository build. The engineering hostname is retained by the Worker configuration and returns 404 for retired paths.

## Build and deploy

GitHub Actions validates the release and deploys the Cloudflare Worker from `main`. Run `node platform/release.mjs` to validate and build locally. The build includes the main website, admin surfaces, shared account services, and cybersecurity workspace.

### Publishing a public product listing

The central workflow checks Cloudflare Worker, Pages, and DNS domains every
15 minutes using the existing deployment credentials. A new public
`adigun*.hephzibahbehulah.com` product with a successful HTML homepage and a
matching page title is discovered automatically. The listing uses the page
title, meta description when present, and the brand inferred from the product
name. Private, preview, and staging domains are excluded.

For separate discovery access, set the GitHub Actions secret
`CLOUDFLARE_PRODUCT_DISCOVERY_TOKEN` once. Scope it to the Cloudflare account's
Workers metadata and Pages read permissions and the company zone's Zone and
DNS read permissions. The deployment workflow keeps using its existing token.

Products can optionally serve `/.well-known/hb-product.json` with `status`,
`name`, `description`, and `division` to supply an explicit listing or mark a
product as a draft. The `public-product-deployed` repository dispatch remains
available for deployments that want to request an immediate check.

The workflow updates `platform/approved-products.json` and dispatches the
existing production release when the live catalog differs. The homepage, brand
pages, Products directory, and sitemap consume the same released listing data.
