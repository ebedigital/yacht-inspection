Combined Yachting — Read-only Inspection History Viewer

Files:
- history.js (REPLACE existing file in repository root)
- report-viewer.html (NEW file in repository root)
- historical-report.js (NEW file in repository root)

No changes to index.html, monthly.html, weekly.html, cloud-next.js,
firebase-cloud.js, Firestore rules, records, or localStorage keys.

Deployment:
1. Back up your repository folder first.
2. Copy these three files to yacht-inspection repository root.
3. GitHub Desktop -> review diff -> commit -> push origin.
4. Sign in and open Dashboard -> Recent Inspection Records.
5. View Report and Generate PDF open a separate READ-ONLY page.
6. Generate / Save PDF uses the browser's print dialog; choose Save as PDF.
   Mobile browsers may expose Print or Share > Print / Save as PDF.

Important limitations:
- Existing cloud record snapshot does not include a dedicated photos array.
  Photos are only shown if the record truly has embedded base64 photo data.
- The viewer uses the original recorded checklist, not the live boat configuration.
- Report print styling reproduces the original report structure/content, but has
  been adapted into a standalone layout; compare test PDFs with the originals.
- A real Firebase sign-in and connection are required for access testing.
- Historical viewer cannot regenerate photos that were never saved.
- No source record is created, updated, or deleted by viewing/printing.
- Firestore permissions are unchanged. Confirm the deployed rules allow both
  approved admin and technician users to read inspections/{id}.

Test plan:
- Two Executive Decision monthly records dated 2026-11-30.
- One Test Boat 1 monthly record dated 2026-11-27.
- One real or test weekly completed record with saved checklist.
- Admin and technician sign-in (desktop and mobile).
- Confirm the three existing record IDs still appear and still download as JSON.
- Check a draft in progress is unchanged after opening a past report.
- Generate PDF using browser print dialog and review data and page breaks.

This package is not deployed automatically.
