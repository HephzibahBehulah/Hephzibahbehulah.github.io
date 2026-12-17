# Cinema browser runtime packaging correction

Production verification found that both Three.js ESM files were absent: the generic `*.min.js` ignore rule excluded local vendor modules from Git. Earlier full-film local tests exercised those local files; they did not prove production WebGL availability. Licensed city-video playback was independent and remained functional. The original film option could only fall back until this correction.

Both exact Three.js0.180.0 browser files are now tracked with precise ignore exceptions. `THREE_VENDOR_PROVENANCE.json` records the official npm tarball, its verified SHA-512 integrity and individual SHA-256 hashes. The module's only relative dependency is `three.core.min.js`; the MIT license remains adjacent. No CDN, external runtime download, new model service or billing change is involved.

The release build fails if either module or the MIT license is absent from built public output. A clean Git archive build verifies tracked source, rather than relying on local untracked files. `check-cinema-runtime.cjs` exercises an actual WebGL canvas, advancing camera/timeline, pause, mobile overflow and disposal after selecting a city film. Public verification must additionally match normal-CA HTTPS hashes and the exact deployed commit before calling the issue fixed.
