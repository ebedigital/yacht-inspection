# Combined Yachting — Mobile PDF / Dashboard update (Dec 23, 2026)

Replace ONLY these two files in the root of the existing `ebedigital/yacht-inspection` repository:
- `fleet-weekly.html`
- `fleet-dashboard.html`

Do NOT delete any JS dependencies or assets. Monthly inspection HTML, checklists, Firestore rules and data are unchanged.

Changes:
- Weekly Generate PDF: Android -> Chrome native print/Save as PDF (Letter paper), iOS -> PDF Share/Save to Files (with preview fallback), desktop -> existing PDF download.
- Weekly PDF Preview button still opens the existing embedded PDF preview.
- iPhone date input is left-aligned; a new blank Weekly inspection defaults to America/Los_Angeles local date. Previously saved drafts keep their own dates.
- Removed the long TEST-only paragraph at the bottom of Fleet Dashboard. Security restrictions are unchanged.

Important: the native Android print view is HTML derived from the same checklist snapshot, styled to match the professional Weekly report as closely as practical; iPhone/desktop continue using the original PDF-lib generator. Device/browser output is subject to actual browser print implementation.

Validation: JavaScript syntax and structural assertions only; actual iOS/Android print/share, Firebase authentication and saved report history MUST be tested on devices before rollout. Weekly cloud write rules remain read-only.

Suggested tests:
1. On Android Chrome open Nauti Time Weekly, tap Generate PDF, confirm Save as PDF dialog (Letter) and inspect printed checklist.
2. On iOS Safari, tap Generate PDF and confirm Share > Save to Files; test fallback if Share is unavailable.
3. Preview PDF on desktop; Generate PDF download.
4. Set date manually, reload to confirm draft retains date; create a new boat draft to verify California date.
5. Check 9 Monthly cards and Weekly cards, and that Firebase history still reads without errors.
