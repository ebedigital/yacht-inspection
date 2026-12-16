# Combined Yachting — Fleet Weekly Inspection V1 (TEST PILOT)

**This is a separate Weekly module.** It preserves the original `monthly.html`, `weekly.html`, `fleet-monthly.html`, all Monthly checklists, and all existing Firestore documents. **No files have been deployed and no live rules have been published by this ZIP.**

## Source-based weekly templates

| Boat name as used in Fleet | Items | Sections | Source | Status |
|---|---:|---:|---|---|
| Ho'Okipa | 95 | 9 | Ho’okipa Weekly Inspection 09.28.26.pdf | Source-backed weekly TEST |
| Executive Decision | 81 | 7 | Executive Decision Weekly Inspection 09.12.26.pdf | Source-backed weekly TEST |
| Surf N Turf II | 55 | 5 | Surf N Turf.pdf | Source-backed checklist, weekly classification for final review |
| Sweat Equity | 27 | 4 | Sweat Equity.pdf | **PROVISIONAL**: source labeled Wajer / Category 2 (weekly designation unconfirmed) |

Weekly actions remain disabled for Nauti Time, Beluga, Beirut, Navigator, and Start Me Up until a verified source is available. Source observations/readings were **not** copied into new inspection drafts.

## Install procedure (do not skip the security rules)

1. Back up the existing GitHub repository files and keep a copy of the **currently published** Firestore rules from Firebase Console → Firestore → Rules.
2. Inspect `firestore.rules.PROPOSED`. It contains the previous V4 rules **plus one new, additive match** for `/fleetWeeklyInspections/{reportId}`. Compare it against the currently published rules. **If your live rules have changed since V4, merge only the new Weekly match; do not overwrite newer changes.** Rule publishing affects the entire Firebase project.
3. Test the proposed rules using the Firestore Rules simulator/emulator if possible. The new collection permits approved users to read, permits completed test-only weekly saves, prevents updates, and permits only admins to delete tagged test records. **Do not publish for real use until tested.**
4. After approved rule verification, deploy the **six** web files in this ZIP to the ROOT of the existing `ebedigital/yacht-inspection` repository:
   - `fleet-dashboard.html` — updated Weekly buttons only.
   - `fleet-history.html` — unified Monthly + Weekly TEST history and filters.
   - `fleet-weekly.html` — new standalone Weekly form with PDF output.
   - `fleet-weekly-checklists.js` — the four blank PDF-sourced templates.
   - `fleet-weekly-firebase.js` — separate weekly cloud archive.
   - `weekly-source-review.json` — optional source audit file (not required by the app; keep local if preferred).
5. **Keep unchanged:** `index.html`, `fleet-monthly.html`, `fleet-firebase.js`, `fleet-auth.js`, `fleet-checklists.js`, `monthly.html`, `weekly.html`, `assets/`, original login and PDF logic. No Firebase secrets or original customer PDF documents are included in this ZIP.
6. In GitHub Desktop, inspect Changes before Commit and Push. Suggested commit: `Add Weekly Fleet TEST checklists and unified history`.
7. After GitHub Pages deployment, sign in at `https://ebedigital.github.io/yacht-inspection/` with an approved Firebase account, then try `fleet-weekly.html?boat=Executive%20Decision`.

## Validation checklist — use dummy readings only

- Confirm Weekly buttons work for 4 source-based boats; all other boats show a disabled Weekly control.
- Change yacht and reopen the page to confirm the correct checklist, notes, and locally saved draft appear.
- Complete all checkpoint statuses/readings and fill inspection date/inspector. Save must remain disabled until 100% completed.
- Set one result to Not Satisfactory: a note is required before cloud save.
- Select **Save TEST Weekly to Firebase**. Confirm success and verify the record exists under **Firestore → fleetWeeklyInspections** with `type=weekly`, `schema=fleet-weekly-v1`, `testOnly=true`.
- In **View All Inspection History**, filter by Weekly/Monthly and boat. Both collections should show their test entries.
- Open saved Weekly report, check read-only snapshot, and export PDF. The report is explicitly labeled TEST ONLY.
- If admin, open saved Weekly record and use Delete TEST. Confirm the document is removed from Firebase and History.
- Recheck an existing Monthly report (such as the saved Beluga dummy record) to verify its untouched behavior.
- Test on iPhone/Android and desktop. The PDF library loads from jsDelivr and needs internet. If unavailable, use **Preview / Print** then browser **Save as PDF**.

## Safety and limitations

- TEST ONLY pilot; not authorized for customer-facing reports yet.
- Existing Monthly records are in `fleetInspections`; new Weekly records are in `fleetWeeklyInspections`. There is **no database migration, no automatic JobTread upload, and no modification of prior reports**.
- Weekly saved reports are immutable; they can be reopened, viewed, and printed. **Edit Notes revisions for Weekly have not been implemented.** Make a new test report if corrections are needed; admin can remove the old tagged test record.
- The templates reflect exactly the PDF checklist names/sections, but the checkbox status is not prefilled from old documents. Sweat Equity needs Weekly designation confirmation from Sheree before routine use.
- Browser-driven tests (390px and 1280px layouts, progress, 100% completion validation, findings notes) passed using mocked authentication. **Real Firebase Security Rules, actual cloud writes/deletions, cross-device sync, and live PDF export have not yet been verified.**
- The security rules snapshot is based on V4. Always compare against the active published rules before applying.
