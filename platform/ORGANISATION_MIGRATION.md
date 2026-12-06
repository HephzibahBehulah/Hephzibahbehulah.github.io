# Public website repository transfer and rename

## Approved destination and unchanged service

Transfer the existing private repository `HephzibahBehulah/Hephzibahbehulah.github.io` (repository ID `1305781235`) to `HephzibahBehulahHQ`, then rename it `HephzibahBehulahWebsite`. The final repository is `HephzibahBehulahHQ/HephzibahBehulahWebsite`.

This is a repository ownership/name change, not a website migration. Keep the public domain `https://hephzibahbehulah.com/`, main branch, existing history/issues/PRs and private visibility. Do not copy the repository, recreate its history or create a new Pages site. The personal GitHub profile repository is a separate exception and remains personal/public so GitHub can display its README.

GitHub Actions remains the sole production publisher. Keep Worker `hephzibahbehulah-public`, its checked-in Wrangler configuration, assets, AI/AI Search/rate-limit bindings and existing secrets unchanged. Keep all four custom domains and DNS records unchanged. Cloudflare Workers Builds remains validation-only with `node platform/cloudflare-build-deploy.mjs`; reconnecting its GitHub source must not introduce another deploy command.

## Preparation before the owner transfers

1. Finish active production publishers and record the current main SHA, last successful production run and live `/_hb/status-build.json`. Record repository ID and private visibility. Do not freeze or interrupt an active publisher.
2. Verify destination-name availability through authenticated repository metadata. A 404 only establishes that the current integration cannot see a repository there; the owner must resolve any naming conflict GitHub reports.
3. Roll out the backward-compatible `HB_PUBLIC_CATALOG_REPOSITORY` Actions variable support in all 19 product notifiers and both corporate templates. During preparation, its unset default still targets the existing personal repository. Retain the successful-production/provenance checks, missing-credential fallback and existing independent publishers. Allow only the old destination and the approved final destination.
4. Prepare owner access to the destination organisation and ensure the connected GitHub App can access the transferred private repository. Check organisation Actions policies, runner availability and repository/environment restrictions without changing billing or buying anything.
5. Prepare owner access to create a fine-grained notification token after the destination repository exists. Its resource owner must be `HephzibahBehulahHQ` and whose selected repository is the final corporate repository, with Contents read/write only. A token scoped to the personal resource owner must not be assumed to retain access after transfer. Do not paste, print or commit token values.

## Owner-only GitHub Settings operation

The current connected GitHub integration offers no repository Administration transfer/rename operation. This is a tooling limitation, not a request for new permission. Once preparation is complete, the owner performs these steps:

1. Open the existing repository's Settings → General → Danger Zone → Transfer ownership. Transfer the existing repository to `HephzibahBehulahHQ`, retaining private visibility.
2. In the transferred repository's Settings → General → Repository name, rename it `HephzibahBehulahWebsite`. If GitHub offers the desired new name during transfer, use it there and verify the same final result.
3. Check that the repository ID is still `1305781235`, the main SHA/history/PRs are preserved and visibility remains private. Do not create a replacement repository under the old path; that can remove useful GitHub redirects.
4. Grant the existing GitHub integration access to the transferred repository if its installation is restricted to selected repositories. Check Actions repository/environment secret availability and policies; GitHub preserves repository secrets during transfer, but organisation-level policies and secret selection can differ. Do not rotate unrelated credentials.
5. Save the HQ-scoped token as the existing organisation Actions secret `HB_PUBLIC_CATALOG_TOKEN`, available to the 19 product repositories. Set organisation Actions variable `HB_PUBLIC_CATALOG_REPOSITORY` to `HephzibahBehulahHQ/HephzibahBehulahWebsite`, with the same product-repository access. Do this after the final repository exists and the token has been authorised for it.

## Verification after the move

- Fetch the repository by its unchanged ID and confirm the exact final owner/name, private visibility and expected main SHA. Check old URL redirects without treating them as proof that cross-repository POST requests or token scopes work.
- Update the local origin, source-of-truth documentation and any remaining automation references to the final name. Preserve historical release evidence rather than rewriting old receipts.
- Reconnect Cloudflare's validation-only GitHub build source to the final repository if required. Preserve the existing Worker identity, bindings, commands and all domain/DNS values. No additional Worker or production publisher is needed.
- Run the existing Integrated platform validation workflow on the final main commit. Confirm required checks and actual production deployment succeed; verify the live build SHA and public routes/assets, not just a green validation check.
- Run one product notifier with the HQ-scoped secret and destination variable. Verify delivery to the transferred repository, central reconciliation and live catalogues. A skipped notifier or scheduled fallback is not proof of instant delivery. Keep all product domains, brands and independent runtimes unchanged.
- Verify homepage, Products, Films, CyberLearning, navigation/theme/mobile layouts and all 19 existing product landing URLs. Verify a no-change reconciliation does not create needless releases.

## Recovery

If the transfer or renamed-source connection prevents a new release, leave the currently serving Cloudflare deployment in place while correcting repository access, workflow permissions or notification settings. Do not repoint DNS, deploy from a second pipeline or claim the transfer itself removed a serving Worker. If a verified new release regresses, restore the known-good Cloudflare version through the established rollback process. Reversing repository ownership is a separate owner operation and must not be treated as an automatic rollback.

The migration is complete only after ownership/name, private visibility, the sole publisher and an actual product notification have been verified at the new destination.
