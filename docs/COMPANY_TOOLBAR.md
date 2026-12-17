# Company navigation station and search

The shared company footer is one horizontal station: full official banner, five division links, the nine existing company/social destinations, site search and copyright. No destination is removed. Mobile scroll stays inside the station; focused items scroll into view. Tooltips support pointer and keyboard focus. The entrance keeps its existing minimal Credits/Enter controls; external product studios are excluded.

Coverage: second homepage, Brands, five divisions, Products, Films, About, Contact, AI Agent, Profile Tools and logged-out Account. Company legacy HTML receives the same module through the existing router. Default homepage source and preference source remain unchanged.

Films has centered division navigation in the exact Elektroniker / Trading / AI / Evangelist / Politics order. Its search icon opens the existing filters/screening tools. Native players, captions, downloads, destinations, hash selection, pause and product controls remain available.

Brand search previously set `hidden` while carousel display rules kept matching and nonmatching cards visually present. An explicit scoped hidden rule now removes filtered cards. Each division has a search dialog with visible results, clear, no-results status, Enter selection, Escape and focus return. Site search on other company pages links to canonical pages and published product results; no backend or invented data is involved.

Evidence: `scripts/check-company-footer.cjs`, `scripts/check-company-search.cjs`, their JSON receipts, `scripts/check-live-catalog-stages.cjs`, and the GTA/native-film checks. Local browser coverage includes desktop and mobile, no document overflow, preserved footer hrefs, native playback, product search/reset and original page isolation.
