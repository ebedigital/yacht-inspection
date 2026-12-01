COMBINED YACHTING — ADMIN-ONLY HISTORICAL NOTE EDITS + BLACK/GREY PDF BRANDING

STATUS: TEST PACKAGE — REVIEW AND TEST BEFORE DEPLOYMENT

Replace these two files at the root of the yacht-inspection GitHub repository:
  - report-viewer.html
  - historical-report.js

Do not replace or change firebase-cloud.js, cloud-next.js, weekly.html, monthly.html, history.js,
or local storage. Do not delete any Firestore records or collections.

NEW FEATURES
- The original logo is loaded from the existing weekly.html/monthly.html assets.
- Black, dark grey, white and red accent styling (no blue section headings).
- Exact approved subtitle:
  Monthly: Comprehensive monthly condition check, findings, and service recommendations.
  Weekly: Comprehensive weekly condition check, findings, and service recommendations.
- Admin-only Edit Notes in the historical report viewer.
- Can edit/remove saved checkpoint notes, observations, and recommendations.
- Can remove text by clearing a note field, then Save Note Revisions.
- Original snapshot values and checklist are never changed.
- Revisions are stored on the EXISTING Firestore inspection document in two NEW fields:
    noteRevisions: map of note field keys to revised string values (including empty strings)
    noteEditHistory: array of changes, editor UID/email and date
- Generate / Save PDF uses revised notes without creating new inspection records.
- Technician remains read-only, provided Firestore profile role is technician.

IMPORTANT ROLE NOTE
If Travis is still assigned role='admin' temporarily, the existing role policy ALSO permits
him to edit notes. Set his role to technician if you want editing limited to permanent admins.

FIRESTORE PERMISSIONS
The deployed rules must allow active admin accounts to UPDATE inspections/{recordId}.
The earlier known rules allow this. This package does not modify security rules.
The transaction checks the editing user's fresh users/{uid} profile before saving.

SAFETY / COMPATIBILITY
- The app retains the original report's inspection type, results, dates, checklist,
  readings, and the original technician's note fields.
- A note is editable only if an original or revised note field exists on a checkpoint.
- Existing inspection history records without revisions render as before, with the new colors.
- Cleared notes do not display in regenerated PDFs, but remain in the original snapshot and log.
- Download JSON includes original values and revision fields as a complete backup.
- The Edit Notes dialog never touches localStorage or active inspection drafts.
- This changes only the historical viewer, not the newly generated Weekly/Monthly PDF layouts.
- Browser printing uses Print / Save as PDF (not a downloadable server-side PDF).

TESTING STEPS
1. Back up the two current files before replacing.
2. Copy report-viewer.html and historical-report.js into the GitHub repo root.
3. Commit and push using GitHub Desktop only after reviewing the changes.
4. Login as Sheree (admin), open one real historical Executive Decision record.
5. Use Edit Notes, change or remove a note, and save. Refresh, confirm changes persist.
6. Generate / Save PDF: revised notes shown, untouched results/readings intact.
7. Download JSON to confirm original values are preserved and revision log recorded.
8. Login as a technician and confirm Edit Notes button is unavailable.
9. Test in mobile browser, especially scrollable Edit Notes dialog and Print/Save PDF.
10. Check both Executive Decision records and Test Boat 1, and verify cloud record count.

VALIDATION COMPLETED LOCALLY
- JavaScript syntax checked with node --check.
- Unit-level rendering checks passed for Monthly and Weekly notes and empty-note revisions.
- Real Firestore integration and mobile browser print/save need testing with authorized accounts.
- Existing saved records were not changed by preparation of this package.

ROLLBACK
Restore the backed-up report-viewer.html and historical-report.js from Git history.
The added revision metadata remains on any previously edited record and does not affect
older read-only viewers.
