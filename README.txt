NAUTI TIME - FINISH ONLY FIX

The earlier combined installer completed Step 1 (Nauti Time template) but incorrectly reported Step 2 as failed. This recovery installer finishes ONLY the compact PDF preview step. It does not repeat or overwrite the Nauti Time template.

1. Copy APPLY_FINISH_NAUTI_PDF.cmd, finish-nauti-pdf.ps1, and nauti-compact-code.txt beside monthly.html in your existing yacht-inspection folder.
2. Double-click APPLY_FINISH_NAUTI_PDF.cmd; look for SUCCESS.
3. Open monthly.html in VS Code Live Server and hard-refresh.
4. In Manage Boats & Checklists look for Add / Update Nauti Time Template. If the boat is not yet in the list, back up Boat List first then click the template button. Do not repeat the template button if already configured.
5. Select Nauti Time, click Preview PDF with all unchecked. Confirm DRAFT and compact layout. Check Generate PDF and actual print page count at Letter 100% scale.
6. Test existing yacht, notes and cloud sync. Do not push until browser tests pass. Exclude cmd, ps1, txt, and backup files from GitHub commits.

NOTE: Existing yacht photos and the sample visual mockups are not part of this fix.
