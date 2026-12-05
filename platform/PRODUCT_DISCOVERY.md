# Product discovery hub

`/products` uses `product-discovery.js`, `product-discovery.css` and the curated
`product-discovery.json` learning profiles. The shared company header, footer,
brand identity and clean public route remain the site's standard components.
The original `cinematic-catalog.js` still renders brand-page catalogs.

The hub merges the bundled public catalog with the approved-product catalog
produced by `platform/approved-products.mjs`. Existing announced entries retain
their status, including the owner's Oscilloscope Coming soon announcement.
Product launch availability is independent of whether a finished campaign film
exists. A film announcement must never imply that an existing workspace is
unavailable.

Every product needs an honest headline, concise purpose, learning topics and
mission categories in the learning-profile JSON. Available workspaces have a
three-step first mission. Unavailable or planned experiences have no invented
workflow. New products should be added to the authoritative catalogs first;
then add their learning profiles. Node tests enforce complete coverage.

Cards preview the corresponding film-library clip in place and preserve the
complete interface frame. Only the clicked preview loads video metadata, and
starting a film pauses the others. Brand, learning mission, search and launch
availability filters are reflected in the URL. Reset and browser history restore
the catalog state. Empty brands link to their brand page rather than fabricating
products. Surprise me chooses an available workspace with a real first mission;
it does not claim that a task has been completed.

The hero's circuit is a separate educational mini-experiment. It calculates
`I = V / R` and `P = V * I` for one ideal resistor and a DC source. Milliwatts are
used for small power values to avoid rounding nonzero values to zero. Moving
marks are illustrative; motion stops for reduced-motion preferences. This is
not a real component-rating or hardware simulation.

Verification should cover all catalog entries, known numerical examples,
filters, empty results, query restoration, native-dialog keyboard handling,
mission expansion, in-place video playback and dark/light viewport layouts.
On restricted Linux test hosts WebKit requires write access to `/var/tmp` for
its media cache. Browser emulation is separate from physical-device testing.
Production releases use the existing GitHub Actions pipeline from main.
