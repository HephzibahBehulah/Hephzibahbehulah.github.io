# Five brand stages — opt-in review

Preview flag: `?orbit-preview=1` on the five exact /brands routes. Default brand
pages, root entrance and second homepage are unchanged.

Actual current visible catalogue counts: Elektroniker13, Trading4, AI3,
Evangelist2, Politics0. Counts were checked against both repository and production
catalogue. Politics has an accessible quiet empty-state, no invented products.

Existing card nodes and ALL destination hrefs survive. Paragraphs/headlines are
hidden only in preview; product names appear on deliberate hover/focus. Primary
image overlays provide launch and campaign icons with 44px touch targets. Existing
POWERGRID experiment stays in a small overflow. Missing genuine campaign/studio
links show unavailable tooltip controls, never fabricated destinations. Catalogue
images are the existing real product captures/approved artwork.

Stable snap-carousel supports swipe, arrows, keyboard and compact grid view;
Elektroniker search appears on demand. Only imagery zooms, not hit targets or
text. Muted licensed city film is a shared backdrop, not product-specific footage.
Pause/reduced motion and static fallback remain available. Brand films retain
original video/source/caption controls inside an explicit dialog.

Closed stage shows product images/icon actions, official existing branding and
compact navigation; descriptions and instructional prose remain off the scene.
Company footer actions remain in an on-demand icon disclosure. Source HTML and
catalogue renderer remain untouched.

Reproduce checks with scripts/check-brand-orbit.cjs. It compares every product
href before/after, verifies actual film progression, catalogue counts and all
five mobile layouts. No approval to change default brand appearance is implied.
