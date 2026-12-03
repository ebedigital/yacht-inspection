COMBINED YACHTING — MONTHLY CUSTOM SECTIONS (TEST VERSION)

Files: monthly.html only. This uses the same existing Firebase cloud scripts, security rules, and local storage key. No cloud records or repository files have been modified by creating this package.

HOW TO TEST
1. Back up the current yacht-inspection/monthly.html and export the boat list from the app.
2. Extract monthly.html to a separate local test folder alongside the project's existing scripts (firebase-cloud.js, auth-gate.js, cloud-next.js, etc.), or replace monthly.html in a backed-up test clone. Do not overwrite the live repository without testing.
3. Sign in with an approved Admin account.
4. Monthly Inspection -> Manage Boats & Checklists -> Edit boat: Ho'okipa.
5. Click "Add Ho'okipa Boston Whaler & Sailboat Templates". This is deliberate, NOT automatic, to avoid changing existing boat configurations unexpectedly.
6. Confirm that the new sections show:
   Boston Whaler: Battery Test; Engine Start / Flush; Gauges and Bilge Pump; General Inspection.
   Sailboat: Battery Test; Gauges and Bilge Pump; General Inspection.
7. Check that other yacht checklists are unchanged. Test Add Section, Rename, Remove Section (confirmation), and Add Checkpoint for a test yacht.
8. Verify the selected yacht's Monthly inspection and PDF list those new sections, and that cloud sync shows "Saved to Firebase" or "Up to date" after changes.
9. Verify in a second browser/device after finishing any unsaved draft; do not overwrite an active inspection.
10. Verify existing records from the dashboard still show their original saved checklist (no migration to historical records).

DATA PROTECTION
- New optional field per boat: customSections: ["Boston Whaler", "Sailboat", ...]
- Existing disabledIds and customItems preserved; master 76 items unchanged.
- There is no automatic migration of existing cloud data, no changes to Weekly, and no Firestore writes until an approved admin edits a configuration and autosync sends it.
- The existing automatic config save updates the shared Monthly checklistConfigs document. Export a JSON backup first; other users' in-progress drafts should be saved before they refresh.
- The new sections are present ONLY for the selected yacht. New items use the original custom-item format and are included in generated Monthly PDF and completed inspection snapshot.
- Section removal also removes its custom checkpoints from that yacht's active template; it does NOT delete already-saved inspection history.
- Full browser/Firebase live integration tests have NOT been performed, only JavaScript syntax and isolated model tests. Use a test copy first.
