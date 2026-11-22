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

### Approving a new public product listing

Add the approved product to `platform/approved-products.json` after confirming the
product page is live and its name, brand, and description are ready for public
release. Use `status: "published"`, the GitHub repository in
`HephzibahBehulahHQ/RepositoryName` form, `name`, `description`, `division`
(`Elektroniker`, `Trading`, `AI`, `Evangelist`, or `Politics`), and the HTTPS
product URL `https://<lowercase-repository-name>.hephzibahbehulah.com/`.
Merging the approved manifest change runs the existing production release
workflow. The build exports the approved display fields to the public directory
and brand filters. GitHub repository creation alone does not publish a listing.
