Combined Yachting — Monthly & Weekly UI Standardization (Dec 2026)

Replace ONLY fleet-monthly.html and fleet-weekly.html after backing up the current files.

Monthly: identical corporate header system with MONTHLY label; date and inspector only; single Save/Preview/Generate action panel; compact Clear Draft; same history panel. Backing button IDs remain hidden for compatibility with local draft JSON import/export handlers.
Weekly: identical header artwork and WEEKLY label; same Save/Preview/Generate actions, Clear Draft placement, and an embedded boat-specific Weekly history panel with View Report/PDF links. Weekly Generate PDF calls existing validated pdf-lib download handler; preview retains the existing PDF modal.

Test safety: Weekly Firebase remains TEST ONLY. No edits to checklist definitions, Firebase security rules, data collections, local draft keys, or PDF generator logic. No live deployment performed.

Prerequisites: existing fleet-checklists.js, fleet-weekly-checklists.js, fleet-weekly-four-yachts.js, fleet-monthly-sweat-equity.js, fleet-weekly-firebase.js, fleet-firebase.js, assets.

Test manually with authenticated staging and mobile devices before live usage.
