# Centered entrance explorer

Default view never opens a panel automatically. Compact SVG controls open a
native modal dialog with Films, Styles, Worlds and Music tabs. Close button,
Escape and backdrop click close it and restore opener focus. Tabs support arrow
keys. Reduced motion removes the 150ms entrance animation; mobile uses a bounded
84dvh panel with internal scrolling. No full-screen backdrop blur is used.

Existing film/layout/world/music/mood/replay/menu-sound/motion controls keep IDs
and behavior; fullscreen appears only when browser API exists. Reset restores
layout/world/film choices without modifying account or site preferences.

Product links are curated from phase0-public-catalog.js, not invented:
AdigunBible, AdigunSimulator and AdigunSPs. Public HTTPS pages were checked and
returned corresponding native titles. Other worlds retain real brand selection
without placeholder product cards. Original homepage source remains unchanged.

Current UI regression: scripts/check-explorer.cjs. It replaces the former
`summary` opener in interaction flows with accessible dock buttons and tab IDs.
Older browser scripts document previous UI and require that opener adaptation.
