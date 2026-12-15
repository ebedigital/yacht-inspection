# Combined Yachting Fleet V6 — Charcoal + Red UI

## What changed
- Charcoal + red styling in Fleet Dashboard, Monthly Inspector, and All History screen.
- Removed anchor from Fleet hero. Replaced background banner image with CSS wave and live text. Original Combined Yachting wordmark retained.
- Dashboard shows only Monthly and Weekly actions per yacht; **View All Inspection History** retained above yachts.
- Fleet mobile header: signed-in account left, Sign Out right, responsive stacking.
- Approved CY favicon assets included.
- No Firebase collection, rules, schema, authentication, or checklist logic modified. Existing V5 browser code for PDF and cloud save is preserved.

## Deploy safely
1. Back up your GitHub Pages repository before replacing files.
2. Copy `fleet-dashboard.html`, `fleet-monthly.html`, `fleet-history.html`, `index.html`, and the favicon files into the repository root. Keep `fleet-auth.js`, `fleet-firebase.js`, `fleet-checklists.js`, existing `assets/` and original `monthly.html` / `weekly.html` unchanged.
3. Review GitHub Desktop Changes: only the intended HTML/icon files should be committed.
4. Commit and Push when ready. Hard refresh your browser after deployment.
5. Verify at mobile 360/390px and desktop 1280px; sign in with an approved account, select a yacht, navigate to All History, preview PDF, and save a dummy TEST ONLY report.

## Important
- Weekly action is still a placeholder until Sheree supplies a validated weekly checklist.
- The Fleet pilot saves **TEST ONLY** documents; do not submit official records yet.
- This package does not delete, migrate, or touch any actual Firestore data.
- No production Firebase or deployed GitHub Pages changes were made by this build.
- `fleet-dashboard.html` has no new hamburger menu: the approved desktop header and selected left/right account row are kept, avoiding a nonfunctional control.
