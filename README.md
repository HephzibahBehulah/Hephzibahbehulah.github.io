# HEPHZIBAH BEHULAH

Repository for the main website and its retained platform services.

## Active surfaces

- Main website: https://hephzibahbehulah.com/
- Cybersecurity workspace: https://cyber.hephzibahbehulah.com/
- Admin control: https://admin.hephzibahbehulah.com/admin (Cloudflare Access protected)
- Admin tools: https://admin.hephzibahbehulah.com/admin/tools/ (private)
- Admin Cyber OS: https://admin.hephzibahbehulah.com/admin/cyber-os/ (private)

Cyber Learning's active source is [apps/pentest-source](apps/pentest-source).
The original [standalone repository](https://github.com/HephzibahBehulah/Hephzibah-PenTestingApp)
is retained separately; editing it alone does not update this deployed copy.
The existing `hephzibahbehulah-public` Worker serves the main site and Cyber Learning.

The former VoltPro engineering suite, its six public workspaces, and `/tools` have been removed from this repository build. The engineering hostname is retained by the Worker configuration and returns 404 for retired paths.

## Build and deploy

GitHub Actions validates the release and deploys the Cloudflare Worker from `main`. Run `node platform/release.mjs` to validate and build locally. The build includes the main website, admin surfaces, shared account services, and cybersecurity workspace.

### Publishing a public product listing

Follow [the public product automation guide](platform/PUBLIC_PRODUCT_AUTOMATION.md).
The central workflow checks owned product domains approximately every 15 minutes;
GitHub may delay scheduled runs. A new private repository alone is not a launch.

Each product must deploy an explicit public `/.well-known/hb-product.json`
document. Its approved name, description, division, URL, version and published
status supply the listing; a page title or hostname does not substitute for
metadata. Use `status: unlisted` for a product that should stay off the automated
feed. A published product also needs a working public HTML entry point.

Successful product deployment notifications use the organisation Actions secret
`HB_PUBLIC_CATALOG_TOKEN` with Contents:write on this corporate repository.
Scheduled discovery remains the fallback when immediate notification is
unavailable. The guide explains the independent product-side workflow setup.

For separate read-only discovery access, use `CLOUDFLARE_PRODUCT_DISCOVERY_TOKEN`
with the existing account/zone metadata permissions described in the guide.
The production publisher continues using its own existing credentials.

The reconciler updates `platform/approved-products.json`, requests the existing
sole production publisher when a catalogue change needs release, and verifies
both public JSON catalogues. It does not publish private repository activity,
commit notes or internal status reports to visitors.
