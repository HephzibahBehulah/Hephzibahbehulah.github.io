# Film library

The public `/films` route is a video-first library. The shared company header,
footer, clean route handling, language/theme controls and account entry stay in
place. Each card has its own native video player with controls and captions. Playing
a card keeps the viewport in place and pauses every other film. The page has
brand/search/type filters,
shareable hash URLs, native captions, keyboard controls and same-origin MP4
video downloads. No transcript panels or paragraphs explaining the film appear.

## Content contract

`apps/public/assets/film-library.json` contains one entry per public product,
five brand campaigns, and company/POWERGRID stories. Shared products can appear
in multiple collections; totals count unique films. A product's release status
is independent of whether its demonstration film is ready. `coming-soon` on a
product film means its demonstration is not yet available.

A product demonstration must show an actual working interface, a visible
cursor, real clicks, the beginning of a task and a checked result. An editable
example may be the starting point, but it must be described as an example.
Never animate a screenshot and call it a completed workflow. Never simulate
successful product features in the video editor. Record failures stay outside
the published manifest. No account credentials or customer data are recorded.

All interface footage is fitted inside the frame without cropping or hiding
controls. Captions and branding occupy the surrounding frame. Action captions
use timestamps captured during the browser session. They must describe the
visible action, not make unrelated capability claims. Current new demos use
on-screen captions and an original synthesized electronic score; they have no
spoken voiceover. Browser recordings may include the product's own simulation
limitations, which must remain visible.

## Reproduction

Prerequisites: Node with Playwright, Chromium, Python 3, ffmpeg/ffprobe and
DejaVu Sans fonts. Configure `PLAYWRIGHT_BROWSERS_PATH` for Playwright's ffmpeg
installation and optionally `CHROMIUM_PATH` for Chromium. Run from repo root:

```sh
python platform/generate-film-campaigns.py
node platform/record-product-films.mjs /tmp/hb-product-recordings
python platform/render-product-recordings.py /tmp/hb-product-recordings
node --test platform/film-library.test.mjs
```

The recorder also accepts a third argument selecting a product key, for example
`adigunsps`. The renderer accepts a second argument with the same product key.
Raw WebM recordings and the session logs stay in the specified scratch
folder. Commit only reviewed final MP4s, posters, VTT captions and the manifest.
Exports are 1920×1080 H.264/yuv420p with AAC and fast-start metadata, suitable
for downloading and uploading as landscape social videos. Do not crop a desktop
workspace into a vertical ad; preserve the full interface if adding portrait
or square editions.

For each new product, add a real workflow to the recorder, assert its result,
review the video at beginning/middle/end and at every action boundary, then
render it. `demonstration` metadata records completed steps, viewport, date and
visible cursor. Output names contain a recording hash so cached older footage
cannot replace a newer cut. The teaser generator preserves verified demos.

## Validation and release

Tests enforce full catalog coverage, unique product videos, file integrity,
working local media paths, caption files, clean video controls and downloads,
and the absence of transcript panels. Browser verification should cover search,
brand/type filters, empty results, deep links, playback, selected-file download,
sharing, themes and narrow/wide layouts. Media verification must check H.264/AAC,
1920×1080 output, positive duration and caption timing. Browser emulation does not replace tests on physical iOS/Android devices. On
restricted Linux hosts, allow WebKit access to its `/var/tmp` media cache before
checking playback.

Production publication follows root AGENTS.md: GitHub Actions deploys main.
Do not deploy from Cloudflare Workers Builds or a local Wrangler invocation.
