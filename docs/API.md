# Track A integration

The client appends /api to the configured origin. Protected calls carry a bearer token. GET reads JSON except file downloads. POST sends JSON except file uploads. The request timeout is 18 seconds or 90 seconds for transfers. Network failures and selected gateway errors on reads get up to two retries. Writes are sent once. A 401 on the current authenticated session ends local access.

| Area | GET paths | POST paths and fields |
| --- | --- | --- |
| Public | /classes | /register (name, email, password, class_id), /login (email, password) |
| Student | /me/attendance, /my-subjects, /notes, /notes/{id}/file, /assignments | /assignments/{id}/submit (file), /ai (question) |
| Teaching | /subjects, /subjects/{id}/attendance?day=YYYY-MM-DD, /assignments/{id}/submissions, /submissions/{id}/file | /subjects/{id}/attendance (day, marks), /notes (subject_id, title, file), /assignments (subject_id, title, details, deadline) |
| Shared | /announcements, /timetable | /announcements (title, body), /announcements/seen, /profile (name, optional password) |
| Administration | /admin/users, /admin/report, /all-subjects | /admin/users (name, email, password, role, class_id), /admin/users/{id}/password (password), /admin/users/{id}/delete, /admin/classes (name), /admin/subjects (name, class_id, lecturer_id), /announcements/{id}/delete, /timetable (class_id, weekday, subject_id, is_break, start, finish), /timetable/{id}/delete |

The client assumes lecturers can read their timetable, notes and assignments. Confirm these scopes and submission IDs with authorised accounts. A missing AI provider can return 503. Request IDs are displayed when supplied.

## Missing server capabilities

- Shared access needs session listing, remote logout, data export requests, notification events and refresh tokens. Notifications currently poll announcements every minute while visible.
- Student views need full history, room information, file sizes and authors, submission rules, notice categories and synced chat history. Chat history currently lasts for the tab session.
- Lecturer tools need QR sessions, edit reasons, reversible first saves, note removal and counts, assignment attachments, review state, targeted notices, categories and notice editing. The assignment editor accepts plain text and date-only deadlines. The review endpoint lists received submissions only.
- Admin tools need account status and class fields, bulk status updates, editing and soft deletion, class sections, academic ordering, atomic timetable editing and authoritative conflict checks. Copy day sends separate writes. Check for partial success before retrying.
- Reports need class, subject, date and weekly data, event logs and server-generated PDFs. Pinning, institutional settings and audit history also need server support. Audit and settings explain availability in the UI.

Track B has not been started. No automatic writes or demo accounts are created on startup.
