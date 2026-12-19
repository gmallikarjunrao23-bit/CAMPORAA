# CAMPORA

Your Campus. One Smart Platform.

Stage 4 contains the public website and the component library. The product tour uses labelled examples and does not access student records. Login and registration are scheduled for Stage 5. No backend or credentials are needed here.

## Run locally

Use Python 3 from the project root.

```sh
python3 -m http.server 3000 --directory frontend
```

Open [the homepage](http://localhost:3000/) or [the component library](http://localhost:3000/design/). No package installation or build is needed. The directory entry uses a relative base URL so both routes work under a project subdirectory.

## Explore the demo

- Use **Watch demo** for the guided walkthrough. Pause it or use the arrows to step through all seven modules.
- Scroll through **How it works** or choose **See it** in any feature. The device screens use shared UI components with sample data located in the English dictionary.
- Use **Get started** to explore student, lecturer and admin examples. The three-way theme control stores your preference locally.
- Use the pause button to turn off the scene and scroll effects. System reduced motion keeps navigation manual. A still version also works without WebGL or on devices reporting at most four CPU threads and 4 GB of memory.

## Hosting

Serve the contents of `frontend/` over HTTPS. The canonical URL, Open Graph images, sitemap and robots file assume the GitHub Pages project path `https://gmallikarjunrao23-bit.github.io/CAMPORAA/`. Replace that base in `index.html`, `robots.txt` and `sitemap.xml` for a different host. A Git push alone does not enable Pages.

Install metadata and icons are included. Offline caching and the service worker are scheduled for Stage 9. The app requires a connection to fetch uncached assets.

## Dependencies and fallback

Pinned local files in `frontend/vendor/` keep the competition demo independent of external CDNs. The first screen uses HTML, CSS and SVG. On capable devices an idle callback loads Three.js after the headline appears. Phones wait until the illustration is almost fully visible. The first navigation gesture activates the scroll libraries. Missing scroll libraries leave the module arrows available.

| Library  | Pinned version | Files from the npm release                            |
| -------- | -------------- | ----------------------------------------------------- |
| Three.js | 0.174.0        | build/three.module.min.js and build/three.core.min.js |
| GSAP     | 3.13.0         | dist/gsap.min.js and dist/ScrollTrigger.min.js        |
| Lenis    | 1.3.4          | dist/lenis.mjs                                        |

Keep the bundled licences and the GSAP licence headers. If deploying with a CDN, use the same pinned package paths on jsDelivr and retain these local files as the fallback. Preserve the GSAP SHA-384 integrity checks in `js/landing/scroll.js`. On upgrades, compute a new digest for each verified distribution file using `openssl dgst -sha384 -binary FILE | openssl base64 -A`.

## Brand

Use `assets/brand/orbit.svg` for full colour, `white.svg` on dark backgrounds and `dark.svg` on light backgrounds. Keep one orbit-dot diameter of clear space on each side. Use a minimum mark size of 20 px except for the dedicated 16 px favicon.

## Verify the scene

Inspect the element with class `scene` while the hero is visible. Its data attributes track the quality level, running state and sampled frame count. The three resource counts represent geometries, textures and shader programs. Scroll away to check suspension. Compare browser heap samples after garbage collection separately from these counts. Graphics drivers and browser caches can change process memory independently.
