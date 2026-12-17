# Cinema library — preview

One original stylized real-time 3D film, **The Five Worlds**, runs 40 seconds.
Two separately credited real Chicago films provide wide skyline and river-corridor
options. Mood presets change palette and lighting; they are not additional films.

| Time | Brand / original procedural scene | Camera |
| --- | --- | --- |
| 0–8s | Elektroniker: energy conductor rings | Wide elevated orbit |
| 8–16s | Trading: moving abstract market bars | Sweep across architecture |
| 16–24s | AI: orbital data core and particle field | Elevated orbit / pullback |
| 24–32s | Evangelist: cross and open plaza | Wide respectful establishing view |
| 32–40s | Politics: civic colonnade and public square | Wide elevated sweep |

Trading bars are artistic animation, not financial data. Geometry does not depict
real company venues. All 3D scenes are original procedural work, not photorealistic
video or copied game/film artwork. Shots use hard cuts; mixed-media crossfades are
not implemented. The current camera uses a continuous wide orbit with changing
height; the descriptions above describe the intended framing of each scene.

Isolated pinned local Three.js 0.180.0 ES modules and MIT license live under
assets/vendor. Existing homepage/build configuration remain unchanged. Cinema
loads only when selected, pauses when requested or hidden, and disposes resources
and animation frames when leaving. Reduced motion renders a static frame. WebGL
failure preserves the photographic background. Optional entrance sound is off by
default and begins only after interaction.

Run `node scripts/check-cinema.cjs` for timeline, pause/replay, reduced motion,
mobile overflow and teardown checks; results: CINEMA_BROWSER_RESULTS.json.
Run `node scripts/check-entrance-preview.cjs` for six layouts and licensed video.
No merge, production wiring, deployment or Brand Rules changes are approved.

Layout and real-film selection are independent: both Chicago clips now play
behind Spotlight, Five Worlds, Living Panorama, Gold Reveal, Photo Orbit and
Floating Mosaic. Photograph panels remain animated stills above real city video.
The original stylized 3D film uses its dedicated Cinema composition. Switching
from one photographic layout to another continues video; only Cinema, pause,
reduced motion or hidden-page state stops it. FILM_LAYOUT_RESULTS.json records
current four-core-layout checks; older receipts describing pause on Worlds are
superseded by this shared-backdrop behavior.
