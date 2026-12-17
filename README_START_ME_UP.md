# CY Fleet Weekly V1.2 — Start Me Up source-based template (TEST ONLY)

## New source
- **Start Me Up**: **86** checkpoints, **8** sections, transcribed from `Start Me Up Weekly Inspection 09.11.26.pdf` (2026-09-11). Historical readings and findings are **not prefilled**.
- Existing four weekly templates are preserved unchanged: Ho’Okipa 95, Executive Decision 81, Surf N Turf II 55, Sweat Equity 27 (provisional).
- Four yachts still awaiting weekly source: Nauti Time, Beluga, Beirut, Navigator. Their Weekly buttons display the existing *Waiting for Checklist* popup.

## Install / rollout
1. Back up your repository and the **currently published** Firebase rules.
2. Replace only `fleet-weekly-checklists.js` in the `yacht-inspection` GitHub repository root. The existing V1.1 `fleet-dashboard.html`, `fleet-weekly.html`, `fleet-history.html`, `fleet-weekly-firebase.js`, and monthly files stay unchanged. The existing dashboard already detects available templates dynamically, so Start Me Up will automatically show a working Weekly button after this file is updated.
3. **Critical:** Existing Weekly Firestore rules allow only the earlier four boats. The included `firestore.rules.PROPOSED` adds **Start Me Up** to that allowlist. **DO NOT replace live rules blindly.** Compare to currently published Firestore rules, merge *only* the Start Me Up addition into its `/fleetWeeklyInspections/{reportId}` match, verify with Rules Playground/emulator, then publish. No other rules must change.
4. Commit the checklist JS change, Push, then open `fleet-weekly.html?boat=Start%20Me%20Up`.
5. Test with **dummy data only**: 86 checkpoints across 8 sections, Port/Starboard Engine Hours, Generator hours, fresh/black/grey water and fuel levels, notes on Not Satisfactory, progress 86/86, PDF Preview and Export, and Firebase TEST save to `fleetWeeklyInspections`. Then check Unified History and (admin-only) Delete TEST.
6. Verify an existing Monthly report such as the Beluga test record still displays normally. No actual cloud writes or live deploys were performed by this package.

## Safety / technical notes
- The weekly form and Firebase adapter remain V1.1 unchanged. The proposed rule change is required for Start Me Up cloud saves; without it, Firestore will reject saves with `permission-denied`.
- Local draft key `cy-weekly-v1-draft-Start Me Up` is separate from the other boats.
- The source document is a historical completed inspection and only supplies **blank checkpoint names/sections** in the new app.
- Existing `fleetInspections` (Monthly), `fleetReportNotes`, `fleetRevisions`, `fleetWeeklyInspections` data, and `users` remain untouched.
- Real Firebase save, rules evaluations, mobile PDF share and cross-device sync remain pending live validation; no production use yet.
