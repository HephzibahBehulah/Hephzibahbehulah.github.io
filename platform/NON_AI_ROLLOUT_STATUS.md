# Public product automation and non-AI rollout

Verified 6 December 2026. Scope: public product metadata and notifications, the pending independent releases, and the owner-requested Cabin landing redesign. Advanced AI work remains paused. The owner reported an Enterprise upgrade; subsequent jobs executed successfully. This integration cannot independently inspect billing entitlement. No billing, budget, repository visibility, DNS, route or secret settings were changed by this rollout.

## Completed automation

- All **19 selected product repositories** have their public metadata document and notification workflow merged.
- All **16 launched products** have source-matching live metadata. The other three repository products—MachineLearning, Oscilloscope and CyberSpace—remain deliberately unlisted. CyberLearning also retains its separately approved planned teaser. No additional product was relabelled as a demo.
- Both live corporate contracts contain **16 products**: `assets/approved-products.json` and `assets/home-products.json`. Cabin is now an approved metadata listing, rather than only an existing homepage card.
- Real cross-repository dispatch is verified for PowerLab, ElectroCAD, IoT, FreeDoc, Eplan and Cabin. This does not claim that all 19 notification workflows were individually dispatched; planned products were not launched.
- Cabin's successful publication triggered notifier **47657013581**, corporate `repository_dispatch` **47657028577**, catalogue commit **b7127c1eca209e7fe831ff637ab783a56e9f1e6d**, and the existing production publisher **47657051957**. Both catalogue contracts and the live release stamp were independently verified.

`HB_PUBLIC_CATALOG_TOKEN` is configured and working. It is not an AI credential. Product callbacks run after their actual successful production publisher; failed builds and pull-request previews do not announce a release. Metadata discovery reads deployed public documents, not private repository contents. An ordinary new repository alone is not a launch.

The fallback schedule is hourly at minute **17**, while repository-dispatch and manual triggers remain unchanged. This creates **75% fewer scheduled invocations** than the previous 15-minute interval, not a guarantee of 75% lower billing. Without an event notification, discovery can take about an hour plus GitHub scheduling delays. The personal corporate repository's allowance is not inferred from the HQ Enterprise plan. Permissions, concurrency, validation and deployment guards are unchanged by this schedule adjustment.

## Verified independent releases

These are concrete publication receipts, not claims that every product feature is complete. Other engineers can subsequently update each repository independently.

| Repository | Verified publication / scope |
|---|---|
| AdigunTokenCalculator | PR57 and production **47572890402** passed; native calculator actions verified. |
| AdigunGamesBank | PR65 and production **47564122791** passed; native game actions verified. |
| adigunFreeDocEditor | Runtime **7319aacb930cabc75a34fdda18b738a7004341e0**, validation **47596117201** attempt 2 and Cloudflare publication **47596117140** attempt 2 passed. Live revision, eight PDF runtime hashes, metadata, native desktop editing/local save and mobile rebuilt entry were checked. Notifier **47647382807** dispatched. The separate old Pages failure was cleared by **47596117231** attempt 2: availability passed, no Pages site was configured, and optional deployment correctly skipped. Later main **7d9afae** changes documentation only and does not require another runtime publication. Desktop/mobile WPS feature parity is not claimed. |
| AdigunBible | Native passage/bookmark actions and metadata published; production **47566864188** passed. New AI drafting remains deferred. |
| adigunEplanAI | Runtime **86a0239fb9880379ffa3091f4f95e6f1ea8ee12b**, main validation **47595728732** attempt 2 and automatic publication **47648256305** passed. Live manifest/index hashes, account guards and metadata matched source. Native guest project creation, four empty sections, A2 sheet creation and JSON export passed; mobile overview passed. Notifier **47648329782** dispatched. |
| AdigunAiAutoCad | Pure non-AI PR858 released; PR859 published **c98f163ead9ae76a5b360a4978911f700243fbef** through **47595316942**. CAD/terminal assets and metadata matched live source. Mixed AI PR857 remains draft. |
| AdigunPowerLab | **db4052342a9f18d7ea24ac4285842559249dfdb6**, native main validation **47584389327** and publication **47585401137** passed. |
| Adigun-AiBible | **9e401cb631378adcdb544b7ff04282d14ae25412** built and published through **47584383028**; its live Pidgin AI-translation assertion remains red and deferred. This is not a fully green AI feature gate. |
| AdigunDrawSheet | Existing Pages/domain restored by owner; publisher PR357 and subsequent **47587346725** passed exact live entry/metadata checks. Independent later changes were preserved. |
| AdigunMultiEditor | Existing Pages/domain restored by owner; publisher PR615 and subsequent **47587179255** passed exact live entry/metadata checks. Another engineer's later **03fb200** application update follows its independent normal publisher; it was not overwritten. |
| AdigunIoT | Live **de102fdf0bad241d502d8f35b8bcb39a4cdd1406** through **47595486177** attempt 2. Only failed downstream jobs were repeated; both original successful phone/laptop matrices were preserved. Live entry/metadata/copilot bytes and Chromium/WebKit native navigation/mobile checks passed. Notifier **47645914501** dispatched. |
| AdigunSPs | Published metadata/runtime receipt **af34dedc79e5a4f03b7fd388fc669cd994417e80**, validation **47575291307** and production **47575291304** passed. The separate C++ risk-assessment limitation and held draft are recorded below. |
| AdigunSimulator | Previously published metadata verified; no new application feature release is claimed here. |
| AdigunCabinLighting | Landing PR105 merged as **76823aeea92b9e1f1953dc788d1b0941362689ce**. PR **47650430731** and exact-main **47653372639** passed all **43 browser cases** and **95 unit tests**. Existing production workflow **47656921090** passed. Live entry, Studio entry, JS/CSS/GLB assets and metadata matched the candidate build/source; Chromium 320/390/768/1440 and WebKit 390/1440 checks passed, including edits, export and actual guest-unlocked Studio transfer. |
| AdigunLightDesign | Reviewed PR311 released after owner authorisation; main acceptance **47589255511** and publication **47589462932** passed. Editor/offline-worker/metadata and existing mappings/bindings verified. |
| AdigunElectroCAD | Reviewed PR978 published **22bf5ce02128c637687dd1fdb77a01627fa60472** through **47595149331**. Exact live release/editor/account/metadata checks passed; routes and bindings preserved. |
| AdigunMachineLearning | Explicitly unlisted; not launched. |
| AdigunOscilloscope | Explicitly unlisted; not launched. No checks are not a readiness claim. |
| AdigunCyberSpace | Explicitly unlisted; not launched. |

## Cabin preservation and public interface

The new landing keeps the live cabin and settings together: adjacent on desktop/tablet, with a stable preview above an independently scrolling control panel on phones. Existing moods, lighting edits, preview/sound, original comparison, fixture isolation, scenario export and Studio transfer remain functional. Timeline scrubbing and camera reset use the native scene/camera implementation. All four existing languages remain available.

The main Studio is unchanged. Raw `App.tsx` bytes from `function Channel` through EOF retain SHA-256 **cfc03eb0bae080b817f97a978ada1682002560441486b57ace7875a0eb5acc7a**. The renderer, scene engine, account policy, HQ default and Studio CSS were not altered. Real guest access still returns the existing four-minute allowance. Functional post-deploy transfer checks used the Studio's existing standard-rendering toggle after verifying its HQ default.

Two specific test issues were diagnosed rather than hidden: initial fixture projections could be cached before native resize delivery, and the HQ preview case exhausted its total 120-second budget when capture began. Test readiness now waits for the real host resize before continuing the real GLB; only that capture case has a 180-second bound. Original selection/edit/save/control assertions and capture remain intact. Both full required suites passed after correction.

Post-release inspection **47657067087** confirmed the original seven Cabin bindings/resource identities and route mapping unchanged. Live version **80497ad2-854f-450f-a739-4c441b4917ae** serves 100% and matches the publisher's version log. No physical output capability or certification is claimed.

The corporate header/footer, five clickable brands, product availability and 130 topic challenges remain live. Products and Films retain their approved interfaces. Operational reports, repository activity, private logs and inspection scripts are excluded from public assets. The existing GitHub Actions pipeline remains the sole production writer; ASSETS, AI, AI_SEARCH, API_LIMITER and Sandbox configuration are preserved.

## Scoped outstanding checks

- **AiBible AI:** the original live Pidgin translation assertion remains unresolved while advanced AI work is paused. Existing non-AI reading/navigation/source-integrity checks covered 66 books, 1189 chapters and 31103 verses; this does not convert the AI gate to success.
- **SPs security assessment:** the one-off GitHub Code Security assessment's C++ component found zero source units because the real ESP32 firmware is an `.ino`. It already used no-build mode; this is not a missing toolchain diagnosis. Draft **PR470**, head **5d56d5a1cfccde660291c4a50194a684c168b4f8**, prepares a genuine C++ source layout with unchanged firmware logic and valid whole-folder sketch. Actual pinned ESP32 compile **47656280953** and normal three-browser/build CI **47656281004** passed. Merge/publication are held. A new-source CodeQL success remains unverified: the free assessment has a 90-day cadence and an Actions rerun keeps the original SHA; no authorised new-head assessment path or paid entitlement was established. No security language, scanner setting or paid feature was disabled/enabled to hide this result.

The GET-only Worker inspector keeps public products as default. Its optional Admin target reports only scoped names/types/resource identifiers, relevant mappings, versions and Access policy counts—not values, identities or policy rules. Missing/denied reads remain explicit; Admin metadata inspection requires a currently private repository. This support inspection changed no Admin configuration. Admin interface acceptance/publication is a separate workstream.

Evidence is retained privately. Source validity, successful publication, deployed bytes, current checks and complete product-feature parity are separate claims.
