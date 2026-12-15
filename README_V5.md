# Combined Yachting Fleet V5 — TEST PILOT update

## Installation — IMPORTANT

1. **Before replacing `index.html`, back up the original existing GitHub `index.html` as `legacy-dashboard.html`.** The new `index.html` redirects to `fleet-dashboard.html`, where the new Firebase login is shown.
2. Copy/replace: `index.html`, `fleet-dashboard.html`, `fleet-monthly.html`, `fleet-checklists.js`, `fleet-firebase.js`; add `fleet-auth.js`, `fleet-history.html` and ONLY the two new images `assets/nauti-time.webp`, `assets/beluga.webp`. Keep all other existing images/files.
3. Do **not** overwrite or delete original `monthly.html`, `weekly.html`, `auth-gate.js`, `firebase-cloud.js`, `cloud-next.js`, `history.js` or original Firestore records. **No rule change** is included in V5.
4. Sign in to Fleet Dashboard with an existing approved Firebase account; test Monthly → Save TEST ONLY → History → View Report → notes revision → delete test using admin.
5. Weekly buttons are intentionally *pending template* until Sheree supplies the actual weekly inspection requirements; they do not create weekly records or reuse monthly templates.

## Scope and limitations

- New dashboard login uses existing Firebase Auth and users/{uid} active/role checks. The underlying Firestore rules still control record access. **Security rules were not emulator-tested** in this package.
- V4 cloud save continues to mark all records TEST ONLY and permits partial test checklists. Not approved for real reports.
- The Fleet dashboard approved banner/layout is preserved; Nauti Time and Beluga photos were supplied by the user.
- Monthly page Save button moved below checklists near Preview and PDF; its original click handler and PDF renderer remain intact. Light theme approximates the Fleet dashboard; a CSS visual regression test is still needed.
- All-history page is a client-side aggregator of up to 100 reports *per yacht* from the existing fleetInspections collection. The database is not changed; large fleets will eventually need pagination and server queries.
- This package changes no Firebase production settings and does not deploy itself. Back up old GitHub files first. Existing `fleetReportNotes` revision/audit functionality remains V4, not redesigned as a direct PDF editor.
