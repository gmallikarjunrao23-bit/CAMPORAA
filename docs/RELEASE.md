# Track A release review

This is a frontend candidate for review. It is not production sign-off. The GitHub branch is the deliverable. Hosting and backend changes are outside this release.

## Measured results

- The live public classes request populated the registration selector. The protected tests used isolated Playwright responses outside the repository. No test accounts or records were written to the live server.
- Chromium rendered all 24 role routes. No document overflow appeared at 320, 375, 414, 768, 1024, 1280, 1440, 1920 and 2560 px. The browser run used reduced motion. Axe checks for WCAG A and AA tags reported no violations on those fixture screens in dark and light mode. The public home, design, login, register, 404 and offline pages also returned no violations in a separate run with increased contrast. Automated checks cover the states scanned only.
- Exercised login for each role, Ctrl+K and arrow navigation to profile, expired-session redirection and return, student file submission, AI response, lecturer keyboard marking and save, two note uploads, review table, admin CSV selection, generated password length, break creation and print PDF generation. The simulated 401 produced an expected browser network error. No uncaught page errors were observed.
- The service worker activated. Reloading offline showed recovery. Reconnecting and selecting Try again opened login.
- Mobile Lighthouse on localhost scored 96 performance, 100 accessibility, 100 best practices and 100 SEO. LCP was 2.6 seconds, over the 2.5-second target. The hero fallback was the largest image. CLS was 0, TBT was 60 ms and the measured transfer was 217 KiB. This measures the initial mobile load before a full desktop WebGL session.
- Two Chromium mobile runs with 150 ms latency, 1.6 Mbps download and 4× CPU slowdown measured LCP of 2.132 and 1.856 seconds, CLS 0 and longest observed interaction events of 168 and 128 ms. These samples cover the menu and product demo. Field INP is unknown.
- Gzip sums per file were 21,317 bytes for CSS and 25,600 bytes for the initial app module dependency graph including registration of the service worker. All three role graphs combined with the initial shell were 51,408 bytes. ESLint recommended checks with browser globals and Prettier checks passed for first-party JavaScript. Styles and primary HTML entry points passed Prettier.
- In the earlier Stage 4 five-minute Chromium idle check, forced-GC JS heap went from 4,813,644 to 4,777,880 bytes. Renderer counts at both ends were 3 geometries, 10 textures and 7 programs. The test used software graphics and emitted driver stall diagnostics. This was not a GPU memory measurement. The later modal pause change has not had another five-minute soak.

## Acceptance checklist

- [x] Frontend builds without a package installation. Documentation, API coverage, contrast table and viva guide are included.
- [x] Browser fixture routes, selected keyboard flows, responsive checks, offline navigation and reduced motion exercised.
- [x] Stage 4 scene and fallback tested. Static assets and code only in this release.
- [ ] Verify every real role against authorised campus test accounts. Sign in, save lecturer marks, reload the student view and compare the admin export. Check the server's permission matrix with the backend owner.
- [ ] Verify empty, error and success states with actual server responses, including files, notes and AI. Try a rejected file, disconnect during a read and reconnect before retrying.
- [ ] Check Safari, Firefox, Edge and physical Android and iOS devices. Install from HTTPS, relaunch, verify the notch insets and check touch targets. Run VoiceOver or NVDA through login, search, calendar, dialogs, reports and error announcements with keyboard only.
- [ ] Repeat the five-minute WebGL check on the presentation laptop. Open and close the preview and verify the scene resumes. Use DevTools Performance to confirm hardware-specific timing.
- [ ] Recheck LCP and field responsiveness on the deployed host. Run an independent ten-minute setup trial and a final privacy review before publishing.

## Remaining differences

Read API.md for the backend gaps. The UI uses plain text for assignment instructions, browser print for PDFs and a browser confirmation for unsaved attendance. The tour uses a sequence of dialogs. Some table sorting, timeline detail, empty illustrations, date and time controls, animation and translation coverage are partial. There is no full offline record access. Keep the server online during a live demo.
