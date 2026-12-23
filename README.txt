FIX: Restore weekly yacht buttons in Fleet Dashboard.

Reason: fleet-weekly-four-yachts.js (already present in GitHub repo) was not loaded by fleet-dashboard.html.

Installation: Replace ONLY fleet-dashboard.html in the same GitHub repo. Keep fleet-weekly-four-yachts.js and fleet-weekly-checklists.js in root. Commit and push; hard refresh.

Expected: Weekly buttons for Nauti Time, Beluga, Beirut and Navigator link to their Weekly checklists, alongside existing five yachts.

No Firebase rules, PDF code, yacht checklists or saved data changed.
