# Combined Yachting – Fleet Monthly Pilot (December 2026)

**Additive test package.** Do not overwrite the existing `index.html`, `monthly.html`, `weekly.html`, `auth-gate.js`, or Firebase modules.

## Test

1. Extract and add the `fleet-monthly.html`, `fleet-checklists.js`, and `assets/` to the same GitHub Pages repository root for a test branch/preview.
2. Visit `/fleet-monthly.html` to test boat-specific monthly checklists and PDF output.
3. Test iPhone Safari (share/save), Android Chrome (Print > Save PDF), desktop print, and a full 99-item Nauti Time report.
4. Do **not** publish/live-link from the existing dashboard until all checklists have been reviewed by Sheree and permissions are configured.

## Scope and important limitations

- Source checklists were transcribed from seven historical PDFs. Nauti Time's existing verified 99-checkpoint source is preserved. **Checklists require human review**, especially wrapped names, section boundaries, and port/starboard applicability.
- **Sweat Equity intentionally has no inspection checklist** until supplied/approved.
- This is an **independent local-draft pilot**. It does not write to Firebase, JobTread, or cloud inspection history; the existing Firebase dashboard remains untouched.
- `Boat Templates` changes are stored **only in this browser's localStorage**, not centrally. Public use of template editing is not a secure substitute for admin-only Firebase management.
- If using this test page publicly, do not include confidential customer/access information. The data files include vessel name and model only, not private access codes, phone numbers, or serial numbers.
- The PDF renderer and mobile iOS/Android paths are inherited from Nauti Time V4.6; **physical mobile regression tests remain required**.
- Yacht image screenshots are retained locally in assets for offline review; confirm photo usage authorization before publishing.
- `checklists-review.json` is a review artifact; it is not the inspection history and does not contain past results.

## V2 changes (pilot)
- Black → charcoal → muted steel-blue gradient on `fleet-dashboard.html`.
- In `fleet-monthly.html`, local **Save Inspection to Local History**, **Edit Notes / View PDF**, **Save Notes Revision**, and **Return to Current Draft**. Notes include optional observations, finding descriptions, priorities and overall recommendations. Inspector, date, and check results remain locked while editing archived notes.
- Revisions keep before/after values and timestamps in this browser. There is **no Firebase sync, server audit trail, authentication, or automatic JobTread upload**. Browser cache clearing can delete records; users should still export JSON backups.
- V4.6 PDF functions were left intact; iOS/Android device testing remains necessary.
- Only add/replace the pilot files to a separate **private testing setup**. Do not publish sensitive saved reports to a public static site.
