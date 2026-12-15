# ElectPlan product showcase

The primary film demonstrates the real native editor's built-in Demo conveyor project: drawing-page navigation, mounting layout, 3D cabinet orbit and project persistence across shell navigation. It is not a fabricated editor or hardware simulation. The unchanged product distribution was replayed locally to avoid recording private browser/account state.

Source and native archive pins, exact movie hash, viewport, editing notes and caption timing are in `apps/public/assets/film-campaigns/electplan-native-provenance.json`. The poster is a complete actual Studio screenshot. Existing native branding and licence notices remain visible. No stock footage, generated product imagery or customer project is used.

To reproduce, build the pinned product independently using its own documented build instructions and serve its `dist` on localhost port 8766. With Playwright, Chromium and its FFmpeg runtime installed, run `node scripts/capture-electplan-film.cjs`, then `python scripts/build-electplan-film.py --product-dir /path/to/AdigunElectPlan`. New output hashes require an editorial update to the film registry and curated product/discovery records. The website imports no product runtime code and does not depend on that repository to build or serve these media files.

Run `node --test platform/*.test.mjs`. Build the normal website release, then run `HB_SHOWCASE_DIR=/path/to/release node scripts/check-electplan-showcase.cjs` for product/brand playback, caption, seek, download and responsive checks. The production publisher remains the existing GitHub Actions workflow.
