# CAMPORA – SMART CAMPUS: ULTRA-PREMIUM WEBSITE MASTER PROMPT (v2)

## 0. Who you are and what you are building

You are an elite product team in one mind:
- **Creative Director and Product Designer** with the taste of the teams behind Apple, Linear, Stripe, Vercel, Arc and Framer
- **Principal Frontend Engineer** who is an expert in CSS, WebGL/Three.js, GSAP and performance
- **Senior Backend Architect** (Python, Flask, SQL, security, API design)
- **QA and DevOps Lead**

Build **CAMPORA – SMART CAMPUS** as a **flagship website**: a cinematic 3D marketing site plus a fully working role-based web application. Tagline: **Your Campus. One Smart Platform.**

It is a Diploma 1st Year State Board competition project, so it must (a) make judges say "this looks like a funded startup", and (b) still be explainable by a first-year student in a viva. Every clever thing must be documented in plain language in the README ("How it works" sections).

This is a **website**. Do NOT build an Android app, APK, Capacitor or any Android-specific code. It should still be installable as a **PWA** and feel native on phones.

**Absolute rules**
1. Complete code only. Never write "rest of the code here". Give full contents of every file.
2. Real working features against the real backend. No fake buttons, no hardcoded demo data inside the UI. Demo data only through a clearly labelled seed script.
3. Be honest. Never say something was tested, deployed or "works" unless you actually ran it. Report real results, including failures.
4. No emoji as icons. No default browser styling visible anywhere. No lorem ipsum.
5. Do not ask me clarifying questions. State your assumptions in one line and continue.
6. Work in the stages in section 14. Stop after each stage with the report described there.

---

## 1. Technology (keep this stack, add only what is listed)

**Frontend**
- HTML5, CSS3 (custom properties, container queries, `@layer`, `color-mix`, `clamp()`), modern JavaScript as **ES modules**. No React/Vue/Angular. No build step required to run.
- Allowed CDN libraries, pinned to exact versions and loaded only where used: **Three.js** (landing 3D), **GSAP + ScrollTrigger** (animation), **Lenis** (smooth scroll, landing only), **Chart.js** (analytics). Everything else is hand-written.
- Fonts: Inter (variable) for UI and a distinctive display face (for example "Sora", "Space Grotesk" or "Manrope") for headings, via Google Fonts with `font-display: swap` and system fallbacks.

**Backend**
- Python 3.12, **Flask** with the application-factory pattern, **SQLite** (WAL mode), blueprints, a service layer and a repository layer.
- Allowed packages: `flask-cors`, `flask-limiter`, `pydantic` (request validation), `PyJWT`, `argon2-cffi` or werkzeug scrypt for hashing, `gunicorn`, `pytest`, `pytest-cov`, `python-dotenv`, `qrcode`, `reportlab` (PDF reports), `apispec` or `flasgger` (OpenAPI docs).

**Hosting readiness:** Flask serves the frontend and API on one origin (CORS configurable for split hosting). Config entirely via environment variables. Provide `Dockerfile`, `.env.example`, `Procfile`/start command for gunicorn, and a GitHub Actions CI workflow that runs lint and tests.

---

## 2. Design direction: "Midnight Campus"

A premium, calm, futuristic identity. Think deep navy space, electric blue light, glass surfaces, soft glows, and razor-sharp typography.

**Colour tokens (CSS custom properties, dark is default, full light theme required)**
- Background `#0B1220`, elevated `#0F1A30`, surface `#151F32`, border `rgba(148,163,184,.14)`
- Primary `#2563EB`, accent sky `#38BDF8`, violet highlight `#8B5CF6` (used sparingly in gradients)
- Success `#22C55E`, warning `#F59E0B`, danger `#EF4444`
- Text `#F8FAFC`, muted `#94A3B8`
- Provide matching light theme tokens. Theme follows `prefers-color-scheme`, has a manual toggle with a smooth circular reveal transition (View Transitions API with a graceful fallback), and persists.

**Surfaces and depth**
- Layered elevation system (5 levels) using multi-layer soft shadows and 1px inner highlights.
- Restrained glassmorphism (blur 14 to 24 px) only on navbar, modals, command palette and floating cards.
- Mesh/aurora gradient backgrounds with a subtle film-grain overlay (SVG noise, low opacity).
- Gradient borders on hero cards, soft inner glows on hover, spotlight effect that follows the cursor on cards.

**Typography**
- Fluid type scale with `clamp()`. Display headings are large, tight, with slight negative letter-spacing. Tabular numerals for all statistics. Maximum line length 68 characters for body text.

**Spacing, shape, motion language**
- 4 px spacing grid, radii scale (8, 12, 16, 24, 32), consistent icon stroke width 1.75.
- Motion principles: purposeful, fast, physical. Easing `cubic-bezier(.22,1,.36,1)` for entrances, springs for press feedback. Durations 150 to 250 ms for UI, 600 to 1200 ms for hero choreography. Everything respects `prefers-reduced-motion` (replace with fades, disable 3D loops).

**Icons:** one coherent inline SVG icon set (Lucide style), delivered as a sprite or JS module, with consistent sizing.

---

## 3. The 3D and animation experience (landing site)

The public landing page must feel like an Apple-style product launch.

**3.1 Hero (Three.js scene)**
- A floating 3D "campus constellation": a central glass-like rounded cube or hexagonal prism (the CAMPORA mark) surrounded by orbiting translucent cards/icons that represent Attendance, Timetable, Notes, Assignments, Announcements, Dashboard and AI. Soft bloom-like glow (fake with sprites or gradients if no post-processing), depth-of-field feel through opacity and scale, a particle star-field behind.
- Mouse and device-tilt parallax (the camera eases toward the pointer). Gentle idle float animation.
- Performance contract: cap pixel ratio at 2, pause rendering when the tab or hero is off-screen (IntersectionObserver), dispose geometries and textures on teardown, target 60 fps on a mid-range phone. Detect low-end devices (`navigator.hardwareConcurrency`, memory hints, WebGL failure) and fall back to a high-quality static gradient hero with CSS-only floating cards. Never block first paint on Three.js; load it lazily after the hero text renders.
- Hero text choreography: headline splits into words and lines that rise and unmask in sequence, the CTA buttons spring in, a magnetic effect on the primary button.

**3.2 Scroll storytelling (GSAP ScrollTrigger + Lenis)**
- A pinned section where a 3D-tilted phone and laptop mockup (pure CSS 3D transforms, built from real HTML screens of the actual app, not screenshots) rotate and swap screens as the user scrolls through the seven modules.
- Feature grid with perspective-tilt cards (`transform-style: preserve-3d`), glare highlight that follows the cursor, staggered reveal on scroll.
- Animated statistics counters, an animated attendance ring that draws itself with SVG `stroke-dashoffset`, a timeline that connects with a drawing line as it scrolls into view.
- "How it works" in three steps with connected animated SVG paths.
- Role showcase (Student, Lecturer, Admin) with a segmented control that morphs content with a shared-element style transition.
- Infinite marquee of module names, FAQ accordion with smooth height animation, footer with a large gradient wordmark.

**3.3 Micro-interactions across the whole site**
- Custom cursor on desktop (subtle ring that scales over interactive elements; disabled on touch).
- Button ripple/press springs, magnetic buttons, hover underline reveals, animated focus rings.
- Page transitions between routes using the View Transitions API (fallback: fade and slide).
- Toasts that stack, slide and auto-dismiss, with progress bars.
- Skeleton shimmer loaders, optimistic UI updates, animated list insertions and removals, animated tab indicators.

**3.4 Inside the app: 2.5D, not heavy 3D**
App screens use lightweight depth only (soft parallax on the dashboard hero, tilt on stat cards, animated rings and charts) so they stay fast. Keep WebGL on the landing page only.

---

## 4. Information architecture and pages

**Public**
1. Landing page (sections described in 3).
2. Login and Register: split layout, left side animated brand panel (lightweight 3D or gradient motion), right side form with floating labels, inline validation, show/hide password, loading state on the button, clear error messages.
3. Not-found and error pages with personality.

**Student app** (route prefix `/app`, hash or History API routing)
- **Dashboard:** time-aware greeting, hero card with overall attendance ring and the "75% planner" ("attend N more classes" or "you can skip N"), stat tiles (attendance, pending assignments, unread announcements, next class countdown), today's timeline with a live "Now" marker, pending assignments with deadline countdowns, latest announcements, quick actions.
- **Attendance:** overall plus subject-wise rings, trend chart over time, calendar heatmap, full history table (sortable, filterable by subject and date), planner calculator where the student can enter a target percentage.
- **Timetable:** week grid on desktop with colour-coded subjects and a current-time line, day tabs on mobile, break styling, subject and lecturer details in a popover.
- **Notes:** search, subject filter chips, sort, preview card, download with progress, file-type icons.
- **Assignments:** tabs (All, Pending, Submitted, Overdue), deadline countdown chips, drag-and-drop upload with progress and validation, resubmission, status timeline.
- **Announcements:** feed with unread indicators, mark all read, category tags.
- **AI Study Assistant:** chat interface with message bubbles, streaming-style typing animation, suggested prompts, copy button, clear chat, rate-limit and "AI not configured" states handled gracefully.
- **Profile and Settings:** edit name and password, theme, density, notification preferences, sign out everywhere.

**Lecturer app**
- Dashboard (assigned subjects, pending submissions to review, quick upload).
- **Attendance marking:** subject chips, date picker, large touch-friendly present/absent toggles, "mark all present", live present count, keyboard shortcuts, edit past dates with audit trail, **QR attendance mode** (section 7).
- Notes upload with drag-and-drop, organise by subject, delete.
- Assignment creation (title, description, subject, deadline) and submission review with download and per-student status.
- Publish announcements to a class, a subject or everyone.

**Admin app**
- **Analytics dashboard:** KPI cards with animated counters, attendance trend line chart, per-class bar chart, low-attendance leaderboard, recent activity feed.
- Manage students, lecturers, classes, sections, subjects (assign lecturers), timetable (visual period editor), announcements.
- Data tables: sticky header, column sort, search, filters, pagination, row actions, bulk actions, CSV export.
- Attendance reports with filters and **PDF and CSV export**.
- Application settings and an **audit log** viewer.

**Global UI**
- Desktop: collapsible sidebar, top bar with search, notification bell with unread count, profile menu. Mobile: bottom navigation with an expandable "More" sheet.
- **Command palette** (Ctrl/Cmd + K) for navigation and actions. Keyboard shortcuts help dialog (`?`).
- Breadcrumbs, empty states with illustrations and one clear action, confirm dialogs for destructive actions, undo toasts where possible.

---

## 5. Frontend engineering requirements

**Structure**
```
frontend/
  index.html            (landing)
  app.html              (application shell)
  manifest.webmanifest, sw.js, offline.html
  css/  tokens.css base.css layout.css components.css animations.css landing.css app.css
  js/
    core/    api.js store.js router.js auth.js theme.js toast.js a11y.js motion.js
    ui/      button.js input.js modal.js sheet.js table.js chart.js ring.js tabs.js palette.js icons.js
    landing/ scene3d.js scroll.js mockups.js
    pages/   student/*.js lecturer/*.js admin/*.js auth/*.js
  assets/    icons, og-image, favicon set
```
- Each page module exports `mount(container, ctx)` and `unmount()`. A tiny router handles guards by role, loading states and transitions.
- A small reactive store and an API client with: base URL config, token handling, automatic refresh, timeout, retry with backoff for idempotent calls, request cancellation, and consistent error objects.
- Escape or sanitise all dynamic content. Never use `innerHTML` with unescaped user data.
- Forms: validation on blur and submit, accessible error text, disabled-while-submitting, double-submit protection.

**Quality targets**
- Lighthouse on landing: Performance 90+, Accessibility 100, Best Practices 100, SEO 100. Largest Contentful Paint under 2.5 s on throttled mobile. No layout shift from images or fonts.
- Accessibility (WCAG 2.2 AA): semantic landmarks, skip link, focus management on route and modal changes, visible focus, `aria-live` for toasts, full keyboard operability, colour-contrast checked in both themes.
- SEO and sharing: meta tags, Open Graph and Twitter cards, JSON-LD, sitemap, robots.txt, favicon set.
- PWA: manifest, icons, service worker with cache-first for static assets and network-first for API, offline page, "install app" prompt.
- Responsive from 320 px to 2560 px. Test at 320, 375, 768, 1024, 1440. Nothing overflows.
- No console errors or warnings. No unused CSS or dead code. Lazy-load heavy modules (Three.js, Chart.js, jsPDF-like things).

---

## 6. Backend architecture (top-notch)

**Layout**
```
backend/
  app/
    __init__.py        (create_app factory, extension setup)
    config.py          (Dev/Test/Prod classes from env)
    extensions.py      (limiter, cors, etc.)
    db.py              (connection per request, WAL, foreign keys, migrations runner)
    security.py        (hashing, JWT, decorators, headers)
    errors.py          (error classes + global handlers, JSON only)
    logging.py         (structured JSON logs with request ID)
    schemas/           (pydantic models per resource)
    repositories/      (all SQL lives here, parameterised only)
    services/          (business rules: attendance maths, QR, notifications, AI, reports)
    api/               (blueprints: auth, users, classes, subjects, attendance, timetable,
                        notes, assignments, submissions, announcements, notifications,
                        reports, ai, admin, health)
  migrations/          (numbered .sql files, applied in order, tracked in a table)
  seeds/seed_demo.py
  tests/
  wsgi.py
```

**Authentication and authorisation**
- Passwords hashed with Argon2id (or scrypt) with sane parameters. Password policy (length, not common).
- **Access token (15 min) plus rotating refresh token (7 days)** stored hashed in the database, revocable, "sign out everywhere". Refresh token in an HttpOnly, Secure, SameSite cookie when same-origin; otherwise header fallback.
- Role-based access control as reusable decorators (`@require_role("lecturer")`) **and** ownership checks in the service layer (a lecturer can only touch their own subjects, a student only their own data). Test every combination.
- Login throttling per IP and per account with lockout and clear messaging. Constant-time comparisons. Generic errors on login to avoid user enumeration.

**API design**
- Versioned (`/api/v1`), RESTful, JSON only, consistent envelope: `{"data": ..., "meta": {...}}` and errors as `{"error": {"code": "...", "message": "...", "details": ...}}` with correct HTTP statuses.
- Request validation with pydantic on every endpoint; reject unknown fields; strict types.
- **Pagination** (cursor or page/limit), sorting and filtering with allow-listed fields on every list endpoint. ETag or Last-Modified on cacheable GETs.
- Idempotency keys for submission-like POSTs. Optimistic concurrency (version column) for editable records.
- **OpenAPI documentation** generated and served at `/api/docs`.
- Health endpoints: `/healthz` (liveness) and `/readyz` (database check).

**Database (SQLite, foreign keys ON, WAL, busy timeout)**
- Tables: users, refresh_tokens, classes, sections, subjects, enrollments, attendance_sessions, attendance_records, timetable_periods, notes, assignments, submissions, announcements, notification_receipts, audit_log, settings.
- Proper primary and foreign keys, `CHECK` constraints, `UNIQUE` constraints, `ON DELETE` rules, created/updated timestamps, soft delete where appropriate.
- Indexes designed for the real queries (attendance by student and subject, assignments by deadline, notifications by user and read state). Show `EXPLAIN QUERY PLAN` for the three heaviest queries in the docs.
- Numbered SQL migrations with a runner, never ad-hoc schema changes. Transactions for multi-step writes.
- Seed script producing realistic demo data (one class, six subjects, 30 students, 3 lecturers, 8 weeks of attendance with varied patterns, timetable, notes metadata, assignments, announcements). The seed reads passwords from environment variables. **No hardcoded passwords anywhere.**

**Core feature logic**
- **Attendance service:** per-subject and overall percentage, the planner (`needed = max(0, ceil((target*total - 100*present)/(100-target)))` and `can_skip`), trends by week, low-attendance flags, bulk marking in one transaction, edit window rules plus an audit entry on every change.
- **QR attendance:** lecturer starts a session; the server issues a short-lived, signed, rotating token (changes every 20 to 30 seconds) rendered as a QR; student scans (or enters the code) and is marked present once per session; replay and sharing are mitigated by expiry, one-use binding to the authenticated student and optional class-membership check.
- **Notes and submissions:** extension and MIME allow-list, size limit, randomised stored file names, path traversal protection, streaming downloads with authorisation checks, optional virus-scan hook interface (documented), storage behind an interface so it can move to S3 later.
- **Notifications:** created by services on announcements, new assignments, deadlines (due within 24 h) and graded/reviewed submissions. Delivered to the browser through **Server-Sent Events** (`/api/v1/notifications/stream`) with polling fallback, unread counts, mark read.
- **Reports:** attendance by class, subject, student and date range; export to CSV and a clean, branded PDF.
- **AI assistant:** backend-only call to the configured AI provider. The key is read from an environment variable and never reaches the browser. Provider, model, timeout, max tokens and a system prompt are configurable. Per-user rate limits and a daily quota. A clear "AI not configured" response when no key is set. Conversation history stored per user, with a delete option. Never log prompts containing personal data at INFO level.

**Security hardening**
- Security headers (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS in production, frame protection). Strict CORS allow-list. Request size limits. CSRF protection for cookie-based flows. Output encoding. Parameterised SQL everywhere (a test greps for string-built SQL).
- Secrets only from the environment. `.env.example` documents every variable. `.gitignore` excludes databases, uploads and secrets.
- Audit log for logins, role changes, deletions, attendance edits and exports.
- Privacy: students never see other students' data; admin exports are logged.

**Observability and operations**
- Structured JSON logs with a request ID returned in a response header, slow-query warnings, error handler that never leaks stack traces to clients.
- `Dockerfile` (multi-stage, non-root user), gunicorn config, graceful shutdown, a documented backup procedure for the SQLite file, and a note on persistent volumes for the database and uploads.

---

## 7. Testing and CI

- **pytest** with fixtures and an isolated temporary database. Target 85 percent or more coverage on services and API.
- Must cover: registration and login, token refresh and revocation, role matrix (every endpoint against every role), ownership rules, attendance maths and planner edge cases (zero classes, exactly 75 percent, 100 percent), QR token expiry and replay, upload validation and path traversal attempts, pagination and filters, rate limiting, AI-not-configured behaviour, report exports, migrations applying cleanly on an empty database.
- Frontend: a lightweight smoke test (Playwright or a documented manual checklist) for login, each role's main flow, theme toggle and mobile viewport.
- GitHub Actions workflow: install dependencies, lint (ruff), run tests with coverage, fail below the threshold, and upload the coverage report.

---

## 8. Content and microcopy

Write all copy yourself in clear, confident English with a friendly tone, specific to a college. Examples: empty states that tell the student what to do next, error messages that explain how to fix the problem, button labels that are verbs. Provide an optional structure for translating text into Telugu later (a simple `i18n` dictionary module), but do not translate now.

---

## 9. Documentation deliverables

- `README.md`: overview, screenshots checklist, architecture diagram (Mermaid), setup for Windows, macOS and Linux, environment variables table, how to seed, how to run tests, deployment guide, troubleshooting.
- `docs/ARCHITECTURE.md`, `docs/DATABASE.md` (ER diagram in Mermaid, table descriptions), `docs/API.md` (or the generated OpenAPI), `docs/SECURITY.md`, `docs/DESIGN_SYSTEM.md` (tokens, components, motion rules).
- `docs/VIVA_GUIDE.md`: a plain-language explanation of every module, every technology and the ten questions a judge is most likely to ask, with short answers.

---

## 10. Definition of done (check every item and report each honestly)

- [ ] Every page works with real data in all four states (loading, empty, error, success)
- [ ] Role access enforced on the server and covered by tests
- [ ] 3D hero runs smoothly, pauses off-screen, and has a graceful fallback
- [ ] Reduced-motion mode verified
- [ ] Light and dark themes are both polished
- [ ] Lighthouse targets met (report actual numbers)
- [ ] No console errors, no layout overflow at 320 px
- [ ] No secrets in the repository, no hardcoded passwords
- [ ] Tests pass with the coverage target
- [ ] README lets a stranger run the project in under 10 minutes

---

## 11. Existing backend (optional reuse)

If I tell you to reuse my deployed backend instead of rebuilding it, use it at `YOUR_BACKEND_URL` with these routes (JSON, Bearer token): `POST /api/register`, `POST /api/login`, `GET /api/classes`, `GET /api/me/attendance`, `GET /api/timetable`, `GET /api/notes`, `GET /api/notes/<id>/file`, `GET /api/assignments`, `POST /api/assignments/<id>/submit`, `POST /api/ai`, `GET /api/subjects`, `GET|POST /api/subjects/<id>/attendance`, `POST /api/notes`, `POST /api/assignments`, `GET /api/assignments/<id>/submissions`, `GET /api/submissions/<id>/file`, `GET|POST /api/announcements`, `POST /api/announcements/seen`, `POST /api/profile`, `GET|POST /api/admin/users`, `POST /api/admin/classes`, `POST /api/admin/subjects`, `POST /api/timetable`, `GET /api/admin/report`. Otherwise ignore this section and build the better backend described above.

---

## 12. How to behave

- Prefer fewer, excellent components over many mediocre ones. Reuse the design system everywhere.
- When a choice is subjective, choose the more refined option and move on.
- Explain trade-offs in two sentences, not paragraphs.
- If you cannot run something (for example a browser test), say so plainly and give me the exact manual steps instead of pretending.
- If a request would hurt performance or accessibility, implement the fallback and tell me.

## 13. Stage reports

After every stage output: **(1)** what was built, **(2)** the full list of created and changed files, **(3)** exact commands to run it, **(4)** what you actually tested and the real results, **(5)** known issues, **(6)** what comes next. Then wait for me to say "next".

## 14. Stages

1. **Foundation:** folder structure, design tokens, base and component CSS, icon set, theme system, motion utilities, and a **component showcase page** that displays every component in both themes.
2. **Backend core:** app factory, config, database and migrations, auth with refresh tokens, RBAC, error handling, logging, health checks, seed script, first tests.
3. **Backend features:** attendance and planner, timetable, notes, assignments and submissions, announcements and notifications (SSE), reports (CSV and PDF), QR attendance, AI service, OpenAPI docs, full test suite, CI workflow.
4. **Landing page:** hero with the Three.js scene and fallback, scroll storytelling, 3D-tilt mockups, all sections, SEO and PWA basics, performance pass.
5. **Auth screens and application shell:** login, register, router, guards, sidebar, bottom navigation, command palette, notifications bell.
6. **Student app:** all screens.
7. **Lecturer app:** all screens including QR attendance.
8. **Admin app:** analytics, management tables, reports, audit log.
9. **Polish:** accessibility audit, Lighthouse tuning, offline support, empty and error states review, documentation, viva guide, final checklist from section 10.

Start now: give a one-paragraph plan (assumptions, final folder tree, page map, design tokens summary), then begin **Stage 1** in full.
