COMBINED YACHTING — FLEET UI CLEANUP (Dec 2026)

UPDATED
- fleet-monthly.html: removed duplicate top panel (Choose Yacht, Boat Templates, dashboard/history duplicates); removed visible hamburger; kept yacht hero + compact dashboard link; moved ALL original menu actions to inline panel at the END of the form, with Clear Draft last. Kept existing DOM IDs and handlers to protect imports, reports, cloud history and PDF.
- fleet-weekly.html: removed the red general template-warning message, retained existing PDF preview and yacht photo. Hid duplicated yacht selector (routing via dashboard link), moved Clear Local Draft to bottom of form.

UPLOAD/DEPLOY
Back up current repo. Replace ONLY fleet-monthly.html and fleet-weekly.html from this ZIP. Existing fleet-checklists.js, fleet-weekly-checklists.js, fleet-monthly-sweat-equity.js, fleet-weekly-four-yachts.js, fleet-firebase.js, fleet-weekly-firebase.js and assets MUST already be in the repository; do not overwrite them. If those two add-on template files are missing, install the earlier review package first. Test in a local/staging deployment before pushing to the live Pages branch.

IMPORTANT
No Firestore security rules, cloud data, authentication, draft keys, or checklist definitions were modified. Weekly cloud saving remains TEST ONLY despite the friendly save-button label. PDF actions retain existing handlers.

LIMITATION
Static/source tests performed. End-to-end Firebase authentication/saving and mobile Safari/Android browser tests require actual authorized devices and cannot be certified by this package alone.
