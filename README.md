# CAMPORA

Your Campus. One Smart Platform.

This branch contains the public website, design library and student, lecturer and admin clients. It uses the existing Track A backend. The public walkthrough uses labelled examples. Signed-in screens request campus data.

## Run locally

Download the upgrade-pass-1 branch or clone it with Git.

```sh
git clone --branch upgrade-pass-1 --single-branch https://github.com/gmallikarjunrao23-bit/CAMPORAA.git
cd CAMPORAA
```

Use Python 3 from the project root.

```sh
python3 -m http.server 3000 --directory frontend
```

Open [the homepage](http://localhost:3000/) or [the component library](http://localhost:3000/design/). No package installation or build is needed. The directory entry uses a relative base URL so both routes work under a project subdirectory.

## Explore the demo

- Use **Watch demo** for the guided walkthrough. Pause it or use the arrows to step through all seven modules.
- Scroll through **How it works** or choose **See it** in any feature. The device screens use shared UI components with sample data located in the English dictionary.
- Use **Get started** to register a student or **Log in** for an existing account. Staff accounts are created by the college. Forms write to the configured server. Use authorised test accounts for demonstrations. The three-way theme control stores your preference locally.
- Use the pause button to turn off the scene and scroll effects. System reduced motion keeps navigation manual. A still version also works without WebGL or on devices reporting at most four CPU threads and 4 GB of memory.

## Check the frontend

Use Python 3.12 and Node 22 in a clean checkout. The local test runner starts both servers with a temporary database and generated credentials.

```sh
git clone https://github.com/gmallikarjunrao23-bit/Campore.git ../campora-test-api
git -C ../campora-test-api checkout d952fcb1e114849c65fb63c93fc56c8ab1922c7f
python3 -m venv ../campora-test-env
. ../campora-test-env/bin/activate
python -m pip install playwright==1.56.0 -r ../campora-test-api/requirements.txt
python -m playwright install --with-deps chromium
python tests/e2e/local.py ../campora-test-api
npm install --no-save --ignore-scripts eslint@9.39.1 @eslint/js@9.39.1 globals@16.5.0
npx eslint frontend/js frontend/sw.js
```

For an authorised external test, use a disposable campus with one student enrolled in the lecturer’s class and a shared demo password. The suite writes attendance, uploads, notices, users and subjects. Load `E2E_STUDENT_EMAIL`, `E2E_LECTURER_EMAIL`, `E2E_ADMIN_EMAIL` and `E2E_PASSWORD` from your secret manager. Set `E2E_URL` to the frontend origin and `E2E_API_BASE` to the test API origin without /api. Run `python tests/e2e/suite.py`. Without an API override the app targets production.

See [Pass 1 audit](docs/AUDIT.md) for measured results.

## Hosting

Run `docker build -t campora-web .` then `docker run --rm -p 8080:8080 campora-web` to check the production server locally. Railway should build the root Dockerfile from the reviewed stage-9 branch with its assigned PORT. After merging, check the deployment status, home page, registration class list and offline retry. Each image derives the worker version from frontend contents. If changing inline scripts, update the matching SHA-256 hashes in Caddyfile. For another API host, allow its origin in connect-src.

Serve the contents of `frontend/` over HTTPS. The canonical URL, Open Graph images, sitemap and robots file assume the production Railway URL `https://campora-web-production.up.railway.app/`. Replace that base in `index.html`, `robots.txt` and `sitemap.xml` for a different host. A Git push alone does not enable Pages.

On HTTPS or localhost, open the site online first. Use the installation option in a supporting browser. The service worker stores the offline recovery page and revalidates public assets in the background. Campus records and sign-in require a connection.

The default backend is in `frontend/js/core/config.js`. For a test server, set `window.CAMPORA_API_BASE` to its trusted HTTPS origin before the app module loads. Omit the trailing /api. Never put credentials in configuration.

## Project guide

- [Architecture](docs/ARCHITECTURE.md) covers loading, routes and data flow.
- [Design system](docs/DESIGN_SYSTEM.md) describes themes and contrast.
- [API](docs/API.md) lists supported endpoints and missing capabilities.
- [Security](docs/SECURITY.md) covers session and file handling.
- [Viva guide](docs/VIVA_GUIDE.md) has a two-minute demonstration and 15 practice questions.
- [Release checks](docs/RELEASE.md) records measured results and open checks.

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
