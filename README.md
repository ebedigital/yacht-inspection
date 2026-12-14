# Combined Yachting Fleet V4 — Direct Firebase TEST ONLY

This build reuses the existing Firebase project and approved user profiles. No existing `index.html`, `monthly.html`, `weekly.html`, `inspections`, or `checklistConfigs` is modified. The standalone Nauti Time app is untouched.

## Test-only cloud saves

All new Fleet records carry `testOnly: true`. The app verifies the saved document by reading it back from the server. Admins may delete **only** test-tagged reports and their related notes/audit revisions. All deletes require a confirmation. Firestore security rules enforce these restrictions independently of the UI.

**Do not use real customer data yet.** This is a pilot until security tests, completeness validation, and actual iOS/Android PDF regression testing pass. The current Fleet V3 save handler allows partially filled test checklists and requires at least one result; don't treat that as approval for official inspection submission.

## Installation

1. Back up the current GitHub files and Firestore rules.
2. In Firebase Console > Firestore Database > Rules, compare / use the included `firestore.rules` as a **complete replacement** of the prior reviewed draft. The existing Monthly/Weekly sections are retained. Publishing changes authorization for the whole Firebase project, so run permission tests before real data use.
3. Replace `fleet-monthly.html`, add/replace `fleet-firebase.js`. Retain `fleet-dashboard.html`, `fleet-checklists.js`, images from the previous pilot. Do not overwrite original `monthly.html`, `weekly.html`, or `index.html`.
4. Sign in at the original dashboard as an approved Firebase account, then open `fleet-dashboard.html`, choose a boat, enter dummy inspection data and click Save to Firebase. Use an admin account to test Edit Notes and Delete TEST.
5. The new rules permit admin-only test deletion of `fleetInspections`, `fleetReportNotes`, and `fleetRevisions`; non-test reports and old inspections cannot be deleted through these new rules.

## Warning

JavaScript static checks only; Firestore emulator rule tests and live role testing have NOT been executed in this build. No deployment or production Firebase writes were performed. Publishing is a user action, not automatic.
