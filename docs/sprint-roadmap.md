# ALERTO-CABUYAO: 4-sprint roadmap

Team: Kim M. Maturan (Lead Programmer) and Ais B. Intia (Group Leader, Docs and QA).

Each sprint is two weeks, so the plan runs eight weeks. I don't have the CSP113 submission dates, so map Week 1 to 8 onto the syllabus and move the documentation items to match the instructor's deadlines. The order is the part that matters: database and auth before forms, forms before the dispatch workflow, workflow before analytics.

## Sprint 1: Foundation and requirements (Weeks 1 and 2)

Goal: a signed-in user lands on the right home page for their role, the database is live, and the requirements documents exist.

| Week | Kim (build) | Ais (docs and QA) |
|---|---|---|
| 1 | Create the Supabase project and run `001_initial_schema.sql`. Confirm Realtime is on for `hazard_reports` and `report_status_logs`. Scaffold Next.js 16 with Tailwind, Lucide, Framer Motion. Write `lib/supabase/client.ts`, `server.ts`, `admin.ts`. Push to GitHub and connect Vercel preview deploys. | Draft the SRS: purpose, scope, the three roles, functional requirements numbered FR-01 onward, non-functional requirements (mobile first, weak signal, 25 m duplicate radius). Write the out-of-scope list (no 911 dispatch, no IoT sensors, no native apps) and the emergency banner wording. |
| 2 | Registration, login, logout. Confirm the profile trigger creates a `citizen` row. Write `proxy.ts`, `route-access.ts`, `requireRole()`. Build the root layout, `EmergencyBanner`, `RoleNav`. Write `seed.sql` with realistic reports at Katapatan Mutual Homes, Cabuyao Poblacion Plaza, and Mamatid National Highway. | Use case diagram and use case specs for report hazard, verify report, merge duplicate, dispatch crew, resolve with proof, export report. Put the ERD from `alerto-cabuyao-erd.mmd` into the SRS. Draw DFD level 0 and level 1. Write the RLS test matrix (who can read, insert, update, per table). |

Exit criteria: three test accounts (citizen, responder, admin) sign in and reach `/report/new`, `/responder`, `/admin` respectively. A citizen opening `/admin` lands on `/unauthorized`. Barangay table shows 18 rows. SRS draft v1 and use case specs reviewed by both members.

## Sprint 2: Citizen reporting and the public map (Weeks 3 and 4)

Goal: a resident on a phone can file a geotagged report with a photo, and everyone can see it on the map.

| Week | Kim (build) | Ais (docs and QA) |
|---|---|---|
| 3 | `useGeolocation` with accuracy reporting and denied-permission fallback. `LocationPicker` with draggable pin. Barangay auto-detect through `detect_barangay`, with manual override. `CameraCapture`, `useImageCompression`, `usePhotoUpload` with retry and progress. `ReportForm` with react-hook-form and zod. | Write test cases for the report form: valid submit, missing photo, GPS denied, pin outside Cabuyao, oversized photo, upload failure and retry. Write a field test checklist for weak signal (throttled network in DevTools, then a real phone on mobile data). Outline the citizen section of the user manual. |
| 4 | `DuplicateWarning` using `check_nearby_duplicates` before submit. `HazardMap` with CartoDB Dark Matter tiles, urgency-colored markers, legend, and the four filters. `my-reports` list and ticket detail page with `StatusTimeline`. `useRealtimeReports` wired to the map. | Run the Sprint 2 test cases on at least two phones and record results. Start the bug log with severity and owner. Add a requirements traceability matrix (FR to test case). Verify duplicate detection with two reports 10 m and 40 m apart. |

Exit criteria: a report filed on a phone appears on the public map without a refresh. A second report of the same category within 25 m triggers the warning. Photo uploads under 1 MB after compression on a throttled connection.

## Sprint 3: Verification, dispatch, and the repair pipeline (Weeks 5 and 6)

Goal: the full `Reported` to `Resolved` flow works with the role rules enforced by the database.

| Week | Kim (build) | Ais (docs and QA) |
|---|---|---|
| 5 | Responder queue filtered to their barangay. Verify action with urgency and category correction. `MergeDuplicateDialog` calling `link_duplicate`. Server actions in `actions/transitions.ts` and `duplicates.ts`, each re-checking role. `useRealtimeTimeline` for live ticket updates. | Negative test cases, run directly against Supabase: citizen tries to update status, responder outside their barangay, skipping `Verified`, setting `Resolved` with no after photo, editing a closed ticket, uploading an after photo when the ticket is not in `Crew Dispatched`. Write the use case spec for each status transition. |
| 6 | Admin dispatch queue with barangay, category, urgency, status filters and duplicate counts. `AssignCrewDialog`. `ResolveDialog` that blocks submit without an after photo, then uploads to `hazard-after-photos` and sets `Resolved`. `BeforeAfterPhotos` on the public ticket page. Admin `users` page for promoting responders. | Write the UAT script and walk through it with a classmate playing each role. Regression-run the Sprint 2 cases. Update the traceability matrix. Draft the SDD section covering the status machine and RLS design. |

Exit criteria: one ticket goes through all four stages on two browsers at once, and the second browser updates live. Every negative case in the Week 5 list is rejected with the expected error. The before and after photos show side by side on the public page.

## Sprint 4: Analytics, hardening, and defense (Weeks 7 and 8)

Goal: municipal reporting, a deployed system on Vercel, and a finished documentation set.

| Week | Kim (build) | Ais (docs and QA) |
|---|---|---|
| 7 | Admin analytics: total, open and resolved counts, Mean Time to Resolution, barangay hotspot ranking. CSV export with papaparse. PDF municipal summary with jspdf and jspdf-autotable. PWA manifest and service worker. Replace placeholder barangay centres with official boundary polygons if you can source them. | Finalize the SRS and SDD. Write the full test report with pass and fail counts per module. Verify that CSV and PDF totals match the dashboard numbers. Draft the user manuals for the three roles. |
| 8 | Production deploy on Vercel with production env vars. Mobile accessibility and performance pass on a 375 px screen. Fix all open Critical and High bugs, then freeze features. Load demo data covering all 18 barangays. | Final UAT run and sign-off sheet. Assemble the documentation package. Write the defense script and demo order (report on phone, watch map update, dispatch, resolve with proof, export PDF). Rehearse once with a timer. |

Exit criteria: production URL works end to end on a phone. No open Critical or High bugs. Documentation package matches what the system does.

## Risks to watch

| Risk | Handling |
|---|---|
| GPS accuracy is poor indoors or near buildings | Show the accuracy radius on the map. Let the user drag the pin. Store `gps_accuracy_m`. |
| Weak mobile data during upload | Compress before upload, show progress, retry with backoff, keep the form values if the upload fails. |
| Supabase free projects pause after a period of inactivity | Open the project and hit `/api/health` the week before the defense. |
| Barangay centres in the seed are approximate | Replace with official boundaries before Sprint 4, or state the limitation in the SRS. |
| All code falls on Kim | Ais owns every test case, the seed data review, and the manual, so Kim's weeks stay at build work. |
