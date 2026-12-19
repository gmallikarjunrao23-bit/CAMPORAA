# How CAMPORA runs

Serve the frontend directory as static files. The browser imports JavaScript modules directly. There is no compilation step.

## Public pages

The homepage renders the headline, actions and still artwork first. The scene loader observes the artwork and waits for idle time before importing Three.js. Offscreen, hidden and covered scenes stop scheduling frames. Reduced motion and unsupported devices retain the SVG artwork. The public product story uses labelled illustrative records from the English dictionary. The design route is a separate set of interactive specimens.

## Campus application

1. The hash in app.html chooses a destination without requiring server routing rules.
2. The router checks the tab's identity and chooses a route allowed for that role. A saved destination is checked again after login.
3. The shell provides navigation, search, theme, notifications and a main heading. A dynamic import loads the active role. Each page receives its own request function and abort signal.
4. The API client handles headers, timeouts and errors. A route change aborts outstanding work and runs cleanup. The page boundary shows failures and a retry action.
5. Shared modules implement the timetable, notices, profile, file handling, date controls and export. The browser formats dates using local time. Use the campus time zone on demo devices.

## Data rules

Attendance totals sum present and total sessions across subjects. A subject with no records has no percentage. The planner uses integer counts before rounding. For target T below 100, attend ceil((T × total − 100 × present) / (100 − T)) consecutive sessions when below target. Otherwise the skip allowance is floor((100 × present − T × total) / T). A past absence prevents a perfect score. The charts cover at most 60 recent records. Empty weeks have gaps.

Lecturers submit one complete map of student IDs to true or false. The UI can restore a previously complete register by submitting the prior map. Track A has no revision protection. Admin percentages use aggregated counts and the distribution counts students in each band. The PDF option uses the browser print dialog.
