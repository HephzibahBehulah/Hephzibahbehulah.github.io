# Platform release

The repository builds the main website, private admin surfaces, shared account services, and cybersecurity workspace. The former engineering suite and `/tools` shell are not part of the release.

## Local validation

Run `node platform/release.mjs` from the repository root. It checks the deployment contract, runs retained platform tests, checks browser scripts, builds the cybersecurity workspace, and produces the integrated Worker assets.

## Deployment ownership

GitHub Actions deploys the production Worker from `main`. Cloudflare Workers Builds is validation-only. See `deployment/cloudflare-build.json` and `platform/check-deployment-contract.mjs`.

## Public navigation

`apps/public/assets/company-routes.mjs` maps clean public addresses to static HTML assets. The Worker serves `/products`, `/films`, `/about`, `/contact`, `/profile-tools`, `/ai-agent`, and `/brands/{brand}` directly. Known legacy `.html` addresses redirect with HTTP 308; query strings and fragments are retained. The source filenames remain `.html` because those are build assets, not visitor-facing addresses. Private, retired, API and asset routes retain their existing boundaries.

The same map supplies canonical URLs and sitemaps. Literal company navigation uses clean links; the shared browser runtime also normalizes dynamically inserted company links and keeps company destinations in the current tab.

About and Contact use the shared company header/footer. Contact removes the personal email/location cards and duplicate social block, while preserving the existing email-client draft workflow. It does not send mail through a server or save form entries. Copy message includes a manual selection fallback when the clipboard is unavailable. The recipient for the existing email handoff remains in its client script; removing the visible contact cards is not email-address secrecy.

Responsive verification includes Chromium and WebKit, narrow and wide viewport layouts, light/dark themes, and Android/iPhone/iPad device profiles. These are browser-engine/emulation checks, not physical-device certification. Automated route, cache, SEO and privacy regressions are covered by the platform Node tests. Browser observations and any remaining limits must be reported against the tested candidate before production publication.

## Film library

See [FILM_LIBRARY.md](FILM_LIBRARY.md) for recording real product workflows, verifying results, rendering uncropped downloadable advertisements and extending the video catalogue.
