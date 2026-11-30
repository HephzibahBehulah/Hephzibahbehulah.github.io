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

Deploy `/.well-known/hb-product.json` alongside the product on
`https://<lowercase-repository-name>.hephzibahbehulah.com/`. Serve it as JSON
with `status: "published"`, `name`, `description`, and `division`
(`Elektroniker`, `Trading`, `AI`, `Evangelist`, or `Politics`). The site uses
this file and a successful public homepage response to validate the listing.

For immediate publication, the product's successful deployment job sends the
website repository a `repository_dispatch` event of type `public-product-deployed`
with `client_payload.repository` set to `HephzibahBehulahHQ/RepositoryName`.
Authenticate the dispatch with an installation token authorized for the website
repository. The workflow also runs every six hours and can be run manually for
one repository or for all candidates. Configure `PRODUCT_DISCOVERY_TOKEN` with
read access to the organization's private repository metadata if these projects
are private. Their deployed listing files are read anonymously.

The workflow updates `platform/approved-products.json` and dispatches the
existing production release when the live catalog differs. The homepage, brand
pages, Products directory, and sitemap consume the same released listing data.
