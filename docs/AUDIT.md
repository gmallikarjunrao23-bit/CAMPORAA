# CAMPORA · Pass 1

Baseline stage-9 at 6a39d27. Chromium with Playwright, local static frontend, local Docker/Caddy and read-only Railway checks. Results below apply to the tested routes and states.

## Findings and fixes

| Area | Before | After |
| --- | --- | --- |
| Landing | Header and eight sections present. With scripting disabled Chromium blocks five module preloads, but shows the brand, headline, description and artwork. | No missing section reproduced. Interactive tour requires JS. Story pin mounted. |
| Hero | SwiftShader mounted the scene, reduced quality to level 0, stopped off-screen and restored after simulated context loss. Page hide left zero canvases. | No scene changes. With WebGL disabled the 600 px core and seven satellites remained. Reduced motion showed zero running animations. Four software GPU ReadPixels warnings. GPU memory release was not measured. |
| Worker | Offline-only cache lacked asset revalidation. Reconnect dropped the route. No stale production response reproduced. | Release digest, immediate activation and claim, scoped cleanup, online-first navigation and offline retry retaining the hash. Verified stale asset then fresh response, API excluded and unrelated cache retained. |
| Hosting | Railway HEAD, HTML and JS charset, SVG, WOFF2, manifest, compression and 404 status worked. Missing explicit caching, CSP and permissions policy. Nested missing URLs had a relative home link. | Caddy gzip, immutable versioned vendor paths, revalidated HTML and worker, no-store HTML 404, absolute home link and response policies checked locally. |
| API | Single base in config.js. Live classes request succeeded cross-origin. | Aborted classes request showed “Cannot reach the campus server. Check your connection.” Retry loaded classes. |
| Layout | Some links, filters and day controls below 44 px. No document overflow observed. | Enlarged targets and wrapped narrow day controls. No overflow in 320, 375, 768, 1024 or 1440 px scans across six public views and 24 signed-in routes. No fixed-bar obstruction reproduced. Physical notch and address-bar behavior untested. |
| Assets | Implicit favicon 404, missing maskable icon and app theme metadata. Existing OG, 192/512 PNGs, sitemap and robots reachable. | Added explicit icon references, maskable SVG and theme color. No unexpected failed requests or application console errors in normal JS-enabled scans. |

Axe WCAG A/AA rules at 375 and 1440 px in light and dark found zero violations before and after. Checked route heading focus and dialog dismissal. Automated scans cannot establish full keyboard or screen-reader coverage.

## Browser flows

Eight local tests passed against the real Track A Flask code at d952fcb with isolated SQLite and temporary files.

- Student logged in and viewed attendance, classes, tasks and notices. Student navigation to People was rejected. Logout returned to authentication.
- Lecturer logged in, marked attendance and the student saw 100%. Uploaded note bytes matched the download. Assignment submission reached lecturer review. Announcement changed from unread to read.
- Admin logged in, added a user and subject and checked People and Reports.
- At 375 px the theme survived reload and offline retry restored Attendance. Wrong credentials returned 401 “Wrong email or password”. An intercepted 401 “Please log in again” required a fresh login and restored Attendance. No 24-hour wait.

Production role logins were not attempted because the four E2E variables were unavailable. See README for the external test procedure. No production data changed.

## Lighthouse mobile

| Local server | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline Python | 96 | 100 | 100 | 100 | 2.6 s | 0 | 20 ms | 217 KiB |
| Updated Caddy | 99 | 100 | 100 | 100 | 2.1 s | 0 | 60 ms | 137 KiB |

Single homepage samples with different compression and servers. These are lab observations, not production measurements.
