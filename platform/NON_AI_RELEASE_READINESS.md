# Non-AI deployment readiness

> Historical preparation snapshot from 5 December 2026. Its blocked-runner and disabled-Pages statements are superseded by `NON_AI_ROLLOUT_STATUS.md` (6 December 2026). Retained revision receipts below are historical, not current deployment claims.

Prepared 5 December 2026. AI drafting and new AI capability work are deferred. This report does not authorise a new deployment pipeline. Approved interfaces and independent product repositories/runtimes are preserved.

## Verified corporate release

- Current live commit: `ce3f91acbb8f69c2e7f30658ce87c7bd6a525d49`; live release stamp and both catalogue JSON files match main.
- Current main: 153 platform tests passed; all 61 browser scripts parse; deployment contract passes.
- Existing Chromium/WebKit receipts cover mobile and laptop navigation and challenge behaviour. Fresh live HTTP checks confirm one identical footer and no internal `.html` links across seven principal routes.
- No application code, styles, runtime bindings, DNS, routes, custom domains or public Bible text changed in this non-AI pass.
- Central scheduled catalogue discovery last completed successfully in run47571840078 at current main; the observed Actions restriction is in the HQ product organisation. The corporate repository is billed separately. Instant product dispatch remains unverified without its persistent credential.

## New corrections prepared

- DrawSheet PR355 (`09c00efb37a13262226b4340bb0f8f8945257d47`) and MultiEditor PR586 (`1ea5d5fe1498cd5dbbbf86fe8798ac7d3ed542e9`): replace nonexistent workflow triggers with successful branch-Pages build notifications. No automatic application deployment is introduced.
- AiBible PR407 updated to `478753921a658f116456853a767b70eb3e0ca012`: listen to the actual verified deployment workflow.
- Corporate guide and reusable branch-Pages notification template updated. This documentation is excluded from public release assets.
- LightDesign PR311: actual production build, exact metadata packaging and all 330 native unit tests pass; original script line endings retained so the overall build-script change is one added line.
- Every candidate metadata document passes the actual corporate validator. All 63 workflow files parse. There are 16 published products and three intentionally unlisted repositories.

- AutoCAD PR858 (`4a84f9cdd69d` prefix) and Cabin PR104 (`67a0534c80c2` prefix) contain only non-AI metadata/packaging, dependency and test-budget corrections. Original mixed copilot PR857/103 are drafts and remain preserved. Actual staging/build metadata equality passed; Cabin 95 native unit tests passed.

## Repository inventory

“Source valid” means metadata and notification configuration pass source checks; it does not mean hosting or dispatch is working. Public metadata verification checks the deployed endpoint, not every application feature.

| Repository | Exact inspected revision | Metadata | Readiness / remaining gate |
|---|---|---|---|
| Adigun-AiBible | `478753921a658f116456853a767b70eb3e0ca012` | published | Source valid; metadata PR open. Prior runtime checks reached artifact quota; required current-head CI and merge remain blocked. |
| AdigunAiAutoCad | `4a84f9cdd69d817f80a972fda92b08d669985631` | published | Non-AI PR858; actual asset staging retains metadata byte-for-byte. Copilot PR857 deferred as draft. Required current-head CI blocked. |
| AdigunBible | `16f8e80f0816f4390bb3706f532b38b12422d416` | published | Public metadata currently verified. No new application deployment required for this pass. |
| AdigunCabinLighting | `67a0534c80c2e227bedd43bd39ef2a0e06a187cf` | published | Non-AI PR104: build/typechecks/static scan and 95 unit tests passed; built metadata exact. Copilot PR103 deferred as draft. Current-head CI blocked. |
| AdigunDrawSheet | `09c00efb37a13262226b4340bb0f8f8945257d47` | published | Notifier fix in separate PR. Pages hosting disabled / public404. Not ready for public release. |
| AdigunElectroCAD | `cd0ff74d9456205aebeeb5af3dcf4c09423b1ab1` | published | Metadata transfer fix merged; both PR verification checks passed. Current-main publication blocked before start; review production Worker identity before deployment. |
| AdigunGamesBank | `7f5ffb54c2a845bca385328dbbdc9e9378cd1f44` | published | Public metadata currently verified. No new application deployment required for this pass. |
| AdigunIoT | `a9b0ad25d927673a6c25be107eec71634f73fcec` | published | Native phone/laptop CI passed; artifact upload blocked. Public404; hosting diagnosis blocked. |
| AdigunLightDesign | `8b6d3abad5bba49ce5b08cf3f5fc8aed0b959654` | published | Non-AI PR311; actual build and 330 unit tests passed; built metadata exact. Required current-head CI blocked; review production Worker identity. |
| AdigunMachineLearning | `cd4bdc616b6e5249c0d9b78975a30041dc821062` | unlisted | Source valid; intentionally unlaunched. Do not launch. |
| AdigunMultiEditor | `1ea5d5fe1498cd5dbbbf86fe8798ac7d3ed542e9` | published | Notifier fix in separate PR. Pages hosting disabled / public404. Not ready for public release. |
| AdigunOscilloscope | `8b8509704f948ed94d77d807064cd5ea943a5684` | unlisted | Source valid; intentionally unlaunched. Do not launch. |
| AdigunPowerLab | `01e2933f351274670489c4bbc3919d7c2ce49db9` | published | Source valid; metadata PR open. Prior runtime checks reached artifact quota; required current-head CI and merge remain blocked. |
| AdigunSPs | `af34dedc79e5a4f03b7fd388fc669cd994417e80` | published | Metadata transfer fix merged; native/static PR checks passed. Current-main CI/publication blocked before start. |
| AdigunSimulator | `cef2025c70123c194f50ede8b20bac3c8a2c29d8` | published | Public metadata currently verified. No new application deployment required for this pass. |
| AdigunTokenCalculator | `53da2df09382137b5003654ae7329c202a403fbf` | published | Public metadata currently verified. No new application deployment required for this pass. |
| adigunEplanAI | `fd3408e1c53821255c09c163e06ac783baa4a13f` | published | Exact-main full CI passed (47574316727). Packaging fix merged. Publication47576319702 refused before start by account restriction. |
| adigunFreeDocEditor | `c328de75b59a0780d4069842dd2df92f765db198` | published | Public metadata currently verified. No new application deployment required for this pass. |
| AdigunCyberSpace | `e92d230ef268c3acbe48721077c25befffebbbe1` | unlisted | Source valid; intentionally unlaunched. Do not launch. |

## Prepared deployment order

1. Keep the three unlisted products unlaunched and all AI work deferred. The corporate application already matches current production.
2. Restore the account runner/hosting gates, then run required checks for the exact non-AI PR heads before merging. Prior successful checks from another SHA are supporting evidence only.
3. Eplan has exact-main full CI success and a validated metadata package; its existing publication job can resume when runners are available. ElectroCAD/SPs have validated merged packaging fixes but still need their current-main release gates.
4. Verify each product’s deployed metadata and exact source revision independently. Review the two production account-preview identities before attempting any release there.
5. Run the existing corporate catalogue reconciliation and verify both public JSON catalogues; the corporate application is published last only if a new catalogue release is needed.

## External release gates

1. GitHub Actions account restriction prevents starting new required checks and publication jobs. Storage cleanup was completed earlier; no paid usage was enabled. Do not call a refused job an application-test failure or bypass required checks.
2. Persistent `HB_PUBLIC_CATALOG_TOKEN` remains unconfigured/unverified for instant cross-repository dispatch. Both notifier execution and scheduled discovery require available Actions runners in their respective accounts. The latest central scheduled run succeeded; the observed product-organisation restriction must not be presented as proof the corporate schedule is disabled. No successful instant product dispatch is claimed.
3. DrawSheet and MultiEditor report `private:true` and `has_pages:false`; their root and metadata endpoints return 404. IoT also returns404. The integration cannot inspect Pages settings. Restoring hosting requires an authorised hosting/configuration action; source-only fixes cannot solve this.
4. Preserve current Worker names, environments and bindings. The corporate source declares ASSETS, AI, AI_SEARCH and API_LIMITER/9001, and its contract permits one production writer. AI deferral does not mean removing deployed AI bindings. Do not deploy the two account-preview Workers flagged as production routes until their identities/routing are reviewed. No direct Wrangler deployment was performed.

## Cabin acceptance receipt

The full local 39-test suite passed (39/39, 24.5 minutes) against preserved earlier candidate `5f5d6373466e12062ce79774e82b5c1908d94129` (the mixed branch now held as draft), not the separate non-AI PR104. Its receipts must not be presented as exact-revision CI for PR104. Existing focused tests passed all eight prior failure cases, with three scoped test-budget corrections and every assertion preserved. The non-AI candidate independently passes build/typechecks, 95 native unit tests, lint, six account/static-release guard tests, static release inspection and exact metadata packaging. Full local acceptance does not substitute for the required GitHub gate.

## Overall readiness

The scoped non-AI source fixes and release-preparation checks are complete. No production deployment or paid account change was performed. Eplan has exact-main CI success and is ready for its existing publisher once the account gate is restored. The other prepared PRs and merged packaging fixes still require their exact-current-source GitHub gates, review and publication. Pages hosting restoration and the instant-notification credential remain external dependencies. Do not describe every product as deployed or every runtime feature as newly tested.

## Evidence

Workspace `/workspace/work/product-onboarding`: `non-ai-source-audit.json`, `non-ai-candidates.json`, `main-workflow-audit.json`, `live-metadata-results.json`, `corporate-final-unit.log`, `corporate-live-footer-audit.json`, live catalogue/release captures and browser receipts. Raw logs and access credentials are not published.
