# Automatic public product updates

The corporate homepage shows a compact selection of published products under the five existing brands. Products and Films retain their current layouts. Repository activity, commit messages, private issues, build logs, tokens and update timestamps are never included in the homepage feed.

## Company-assigned brands

The owner has explicitly assigned AdigunGamesBank to **Trading** and AdigunMultiEditor to **Elektroniker**. `approved-products.mjs` applies those assignments to both generated public catalogues, so older deployed metadata cannot undo them during a scheduled or product-triggered refresh. Products still control their public names, descriptions, capabilities, availability and launch URLs; other product brands continue to follow validated metadata. A future intentional reassignment of these two products must update the company assignment and their public metadata together. Unlisted, invalid or unavailable entries do not become published through this rule.

## What runs automatically

`.github/workflows/public-product-listings.yml` discovers company product domains through the existing Cloudflare credentials. It runs on a product notification, a manual request, and approximately once an hour at minute 17 (GitHub may delay schedules). Event notifications remain prompt. Without a notification, fallback discovery can take up to about an hour plus GitHub scheduling delays. Hourly fallback creates 75% fewer scheduled invocations than the previous 15-minute interval; this is not a guarantee of 75% lower billing. No product GitHub repository needs to be public: discovery reads the deployed website, not repository files.

The reconciler checks **existing as well as new products**. Only explicit public metadata can add or revise a listing. It does not infer a new product from an internal repository, a hostname, a README or a page title. A code push without changed public product metadata leaves the description unchanged; visitors opening the product see the current deployed app.

A successful catalogue change is committed to main. The workflow explicitly requests the existing production release workflow because commits made with `GITHUB_TOKEN` do not start another push workflow. It verifies both published JSON catalogues before completing. It does not deploy through a second Cloudflare pipeline. Action failures use GitHub's normal notification settings; workflow summaries and logs remain in GitHub.

## One-time setup in each product repository

1. Copy `platform/hb-product.example.json` into the product's static public output as `/.well-known/hb-product.json`. Update the name, description, brand and exact live URL. Repository names are not required in the public document. Vite commonly uses `public/.well-known/hb-product.json`; a plain static site uses `.well-known/hb-product.json`. For branch-based GitHub Pages, include `.nojekyll`. For Actions-based Pages, explicitly archive the verified public staging directory and confirm the archive retains `.well-known/hb-product.json`: the standard Pages upload action can exclude hidden directories. Never archive the whole repository. If CI or publication uses path filters, include the public metadata document and its packaging scripts. A description-only metadata edit must still reach the deployed endpoint. Preserve the existing custom domain in Pages settings; a CNAME file alone does not configure an Actions-based site. The deployed endpoint must return JSON directly, without redirecting.
2. Use one of `Elektroniker`, `Trading`, `AI`, `Evangelist`, `Politics` for `division`. Use `status: published` only for an experience ready for the public. Keep this document strictly public. Update its description whenever the public benefits or capabilities change. Credentials and internal release notes belong elsewhere.
3. For prompt notifications, copy `.github/workflow-templates/notify-public-product.yml` into the product repository as `.github/workflows/notify-public-product.yml`. Match `Deploy product` to its actual production workflow name and its default branch if different from main. This runs **after a successful production deployment**, on a published release, or manually. It does not publish failed builds or pull-request previews. For a branch-based GitHub Pages site with no checked-in deployment workflow, use `.github/workflow-templates/notify-public-pages-build.yml` instead: it listens to successful Pages builds from the same repository. Do not leave a placeholder workflow name in a published product's notifier. A Worker deployed outside GitHub does not emit a Pages-build event; use its actual publisher notification or the scheduled discovery fallback.
4. Configure `HB_PUBLIC_CATALOG_TOKEN` for that product workflow: a fine-grained PAT with Contents:write on **only** `HephzibahBehulahHQ/Hephzibah-Behulah-Global`, or an equivalent authorised GitHub App token. A product's default `GITHUB_TOKEN` cannot notify a different repository. This token is used only by Actions and must never enter metadata or browser JavaScript.
5. The notifier dispatches to stable repository ID **1305781235**, the current corporate repository `HephzibahBehulahHQ/Hephzibah-Behulah-Global`. That ID survives renames and transfers; no organisation variable or stale repository-name allowlist is needed. A token must still be authorised for the current resource owner. Existing notifiers using the same stable ID remain valid.
6. Deploy the product and run its notification workflow. Check “Publish public product updates” in the corporate repository's Actions tab. Without the notification secret, scheduled discovery still picks up valid deployed metadata.

Current discovery is intentionally scoped to the company's `adigun*.hephzibahbehulah.com` product domains and `HephzibahBehulahHQ` repositories. New private repos without a live, explicitly published product document stay off the public site. Creating a GitHub repository alone is not a public launch.

## Withdraw a listing

Keep its metadata endpoint available with version, URL and `status: unlisted`. The next sync removes it from the homepage feed and from the managed approved listings. A temporary outage or missing metadata does not silently delete an approved product. Existing hand-curated entries on other pages may require an editorial withdrawal there too.

## Scope and guarantees

Only name, public description, brand and launch URL are sent to the homepage. New or changed public descriptions move to the front of the selection. Visitors can filter by the five brands. The complete Products catalogue already has a description-only fallback for new approved tools; the automation does not invent lessons, screenshots or video advertisements. Existing films remain curated and unchanged.

Scheduled discovery is active once the central workflow is on main. Immediate notifications require the one-time setup above in each product repo; copying the template into this corporate repo alone does not install it across the organization. GitHub permissions or branch rules can reject catalogue commits; the workflow fails visibly rather than bypassing those rules.

## Release readiness when Actions is unavailable

All notification and scheduled-discovery workflows need GitHub Actions runner availability. An absent credential notice confirms configuration only; it does not prove that a cross-repository notification was delivered. Artifact-storage limits or account spending restrictions can stop publication independently of application tests. Keep source validation, successful publication, deployed metadata and catalogue discovery as separate checks. Do not disable required tests, introduce a second production publisher, change product hosting or make repositories public to work around an account restriction.

If hosting is disabled, source metadata can remain valid while the public endpoint returns 404. Restore the existing hosting through its authorised configuration before claiming discovery works. Keep unreleased products unlisted; an outage does not change a launched product into a demo.

Validate with `node --test platform/*.test.mjs`. Build through `node platform/release.mjs`. After production release, run `node platform/verify-public-catalog.mjs` and confirm `/_hb/release.json` matches the merged main commit.


## Keep workflow usage bounded

Each product keeps its own tests and production publisher. Batch related changes into a reviewed PR; do not combine product deployments or remove required acceptance checks to save minutes. Run validation for pull requests and main rather than duplicating it on every feature-branch push. Cancel only superseded PR validation; serialize production publication without cancelling an active release.

Use one-day retention for disposable screenshots and test diagnostics where appropriate. Preserve production assets needed by the publisher, release and rollback records, and any required security evidence. Upload diagnostics on failure rather than on every passing run when no visual acceptance artifact is required. Keep path filters aligned with every source, lockfile, release configuration and test dependency.

Check usage before rerunning an expensive suite: fix the observed cause, verify it locally, then run the exact candidate once. A successful PR check does not replace a required main-commit release gate. A skipped notification without its cross-repository secret does not prove delivery.

Billing budgets are owner settings and are not changed by this automation. A paid plan adds included allowance; it does not make all workflow usage unlimited. See `NON_AI_ROLLOUT_STATUS.md` for current release evidence rather than the historical preparation snapshot.

## New product release checklist

Repository creation alone does not publish a product. Before its first public release, include `/.well-known/hb-product.json` in the final deployed output, with an explicit brand and `published` status. Install a notifier matching the real deployment workflow name. Confirm that the final Pages tar archive contains the hidden `.well-known` directory; an earlier build artifact including hidden files is insufficient if the later Pages packaging removes them. Verify the public endpoint returns JSON, run the notifier or central manual discovery, and check both published catalogue JSON endpoints. Missing/invalid metadata now logs the specific skipped product in the discovery job rather than silently omitting its reason.

Curated Products and learning views now refresh existing names, descriptions and brand assignments from approved metadata while retaining authored media, workspace links and lessons. Newly discovered entries do not pretend to have a campaign film.
