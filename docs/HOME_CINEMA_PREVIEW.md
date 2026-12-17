# Existing homepage above a cinematic backdrop — local idea

Two separate pages remain: `/` is the published entrance; `/hephzibahbehulah`
is the existing complete homepage. The production router and local preview adapter inject this
opt-in prototype at `/hephzibahbehulah?cinema-preview=1`. Unflagged homepage and first entrance appearance remain unchanged; index.html remains byte-identical.

The recommendation is a fixed muted city-film layer behind the existing page,
subtle dark scrim and translucent existing surfaces. Existing text colors,
content, grid, navigation, controls and section ordering remain. No heavy page
blur. The backdrop has pointer-events:none; content and existing header retain
higher stacking order. A small scene/pause control uses independent local state;
no entrance preferences are modified. Reduced motion uses a static poster;
hidden documents pause playback; autoplay failure preserves the photograph.

Files: assets/home-cinema-preview.mjs and .css; preview adapter injects only for
the explicit flag. Browser receipts: HOME_CINEMA_PREVIEW_RESULTS.json. Static
preview APIs are intentionally unavailable (503), so backend chat/account actions
are not represented as working locally. Native content controls and navigation
can be inspected without production changes. This is a reviewable proposal,
not approval to change the live homepage appearance.
