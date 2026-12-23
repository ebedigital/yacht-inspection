COMBINED YACHTING — Header + Weekly History Cleanup

Files to replace in your existing yacht-inspection repository:
  fleet-monthly.html
  fleet-weekly.html

Changes:
  • Monthly and Weekly use matching single-line heading typography at desktop and mobile widths.
  • The redundant Weekly TEST-only explanation is removed from visible history.
  • The second "Connected to Firebase" status line is hidden after successful connection; error/status messages still appear.

No changes to checklist sources, PDF generators, Firebase rules or cloud records.
Do NOT delete other repository files.

Testing: Javascript syntax validated. Manual browser and Firebase integration checks remain required.
Note: Weekly new cloud saves are still restricted by the published Firestore rules; this UI cleanup does not enable production saving.
