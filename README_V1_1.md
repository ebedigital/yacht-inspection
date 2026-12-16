# CY Fleet Weekly V1.1 – targeted fixes

Updated files: `fleet-dashboard.html` and `fleet-weekly.html` only.

1. Backup both existing HTML files. Copy these 2 updated HTML files into `ebedigital/yacht-inspection` repository root and replace. Keep all other existing files including `fleet-weekly-checklists.js`, `fleet-weekly-firebase.js`, `fleet-checklists.js`, `fleet-firebase.js`, `fleet-auth.js`, `fleet-monthly.html`, `fleet-history.html`, `index.html`, `assets` untouched.
2. GitHub Desktop: review only these 2 changes, commit `Fix Weekly required findings and pending popup`, push.
3. Test: On yacht without a weekly template (Beluga), click Weekly -> a `Weekly Checklist Coming Soon` modal opens. For yacht with source (Ho’Okipa, Executive Decision, Surf N Turf II, Sweat Equity), Weekly opens form.
4. Weekly form: choose `Not Satisfactory` -> required red Notes / Recommendations + Priority appears; on Port and STBD, two independent panels appear when appropriate. Both mandatory issue descriptions must be entered before TEST cloud save is enabled. Notes and priorities appear in generated PDF. Optional Observation notes remain.
5. Test locally and on mobile first. Only dummy data; existing Firebase rules and collections are not modified. Firebase live save and PDF exports remain unverified here.

All non-HTML files in this ZIP are original V1 dependency/reference assets included for convenience, **do not replace other live app files**.
