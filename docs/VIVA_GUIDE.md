# CAMPORA viva guide

## Two-minute demonstration

Use approved test accounts on a test server. Prepare a class, subject and enrolment in advance. Keep a small PDF ready. Never show tokens, personal records or passwords.

- **0 to 20 seconds** — Open the public page. Point out the seven tools around the campus mark. Show the product tour and explain that these screens use illustrative data.
- **20 to 55 seconds** — Log in as a student. Point out the next class. Open Attendance and change the target. Show the source history and download a note.
- **55 to 90 seconds** — Switch to a lecturer account in a separate browser profile. Choose a subject and date, mark the test roster and save. Refresh the student account to check the change.
- **90 to 120 seconds** — Open the admin profile. Search People, show attendance bands and print a filtered test report. Explain one limit of the existing server.

If the network fails, show the offline recovery screen. Be clear about which actions require the server.

## What the tools do

The dashboard brings the next tasks together. Attendance counts sessions and helps students plan. Timetable shows periods and breaks. Notes delivers teaching files. Assignments collects student work. Announcements shares notices. The AI assistant sends a question to the college server and displays its answer. Students should check answers against class notes.

Lecturers manage their own registers and resources. Admins create accounts, classes and subjects, schedule periods and summarise attendance. The existing server does not expose an audit log or editable institution settings.

## How it works

HTML describes each screen. CSS controls spacing, typography, layout and themes. JavaScript modules handle interactions and network calls. Three.js draws the public scene using WebGL. GSAP and ScrollTrigger coordinate movement with scrolling. Lenis smooths public scrolling. SVG draws the rings and trend. A service worker displays a recovery page when navigation fails. The installed app still needs the server for records.

**Login flow.** The form checks the email and password, sends them over HTTPS to /api/login and receives a token with the user's role. The browser keeps the session in the tab and chooses an allowed page. The server must check every protected request.

**Attendance flow.** A lecturer chooses a subject and a day. The server returns a roster. Each selection changes the local count. Save sends the day and a map of IDs to present or absent values. A successful response confirms the save. A failed request leaves the marks available for correction.

## Fifteen questions to practise

1. **Why build CAMPORA?** A student can check classes, deadlines and attendance without searching several chats.
2. **Why three roles?** Students read and submit work, lecturers teach and mark attendance, and admins organise the college.
3. **What is an API?** It is the agreed way the browser requests data or asks the server to save something.
4. **What is JSON?** It is text that represents values such as a list of classes or a student's name.
5. **What is a token?** It proves a successful login on later requests. Treat it like a temporary key.
6. **Can hiding a button secure a record?** No. The server must check both the role and ownership.
7. **What happens after login expires?** The app clears the session and asks the user to log in again. It rechecks the destination against the new role.
8. **How do you calculate attendance?** Divide the number present by total sessions and multiply by 100. With zero classes there is no score yet.
9. **How many classes can I miss at 8 out of 10?** At 75%, none. After one absence the score would be 8 out of 11, about 72.7%.
10. **Where does the graph come from?** The student API gives at most 60 recent records. Missing weeks stay empty.
11. **How do you avoid slow 3D?** Load text first, lower rendering quality when frames take too long and pause when the scene is hidden.
12. **What if WebGL is unavailable?** A still illustration keeps the same layout and working controls.
13. **Why use a service worker?** It lets the browser show a useful offline page. We keep private records out of its cache.
14. **Can AI be wrong?** Yes. Verify it against teaching material. The provider key belongs on the server.
15. **What would you improve next?** Add server support for richer reports, audit history, QR attendance and remote session controls, then verify permissions with test accounts.
