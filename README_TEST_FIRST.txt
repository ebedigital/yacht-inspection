COMBINED YACHTING — NAVIGATION INSIDE MOBILE MENU
================================================
This update removes the floating Dashboard / Weekly / Monthly bar and places
those links in the existing hamburger menu on phones, and in the normal
header toolbar on larger screens. It also hides navigation during printing.

INSTALL (NO NODE.JS):
1. Make sure you have backed up your yacht-inspection repository.
2. Copy these 3 files into the MAIN yacht-inspection folder (alongside monthly.html):
   APPLY_NAV_NO_NODE.cmd
   apply-nav.ps1
   cy-nav-in-menu.js
3. Double-click APPLY_NAV_NO_NODE.cmd.
4. Wait for SUCCESS. Original HTML backups will be in cy-navigation-backup-*.
5. Test monthly.html and weekly.html using VS Code Live Server.

TEST:
- Phone width: open hamburger. Dashboard, Weekly, Monthly must appear there.
- After closing menu: no floating bottom-right navigation anywhere.
- Desktop: Dashboard, Weekly, Monthly available in top action toolbar.
- Generate a Monthly and Weekly PDF: no menu links in the document.
- Verify all original actions, cloud saving, and existing drafts still work.
- Do NOT commit until the tests pass. Only then Commit > Push origin.

NOTE: This add-on does NOT alter Firebase configuration, inspection data, or
checklist settings. It depends on existing header-polish.js and mobile-menu.js.
The old floating navigation is removed at runtime, not deleted from HTML.
