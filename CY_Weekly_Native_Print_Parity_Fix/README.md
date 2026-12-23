# Combined Yachting — Weekly Native Print Parity Fix

Replace only `fleet-weekly.html` in the `ebedigital/yacht-inspection` repository. Back up the previous file and commit/push in GitHub Desktop.

- Weekly **Generate PDF** now uses native `window.print()` on Android/desktop, like Monthly, rather than silently downloading an auto-generated PDF.
- iPhone/iPad retains Share -> Save to Files.
- Weekly Preview retains its HTML report, suitable for in-app browsers that cannot display blob PDF iframes.
- If opened in Messenger/Instagram WebView, prompts the user to **Open in Chrome** because those browsers may not implement native printing.
- Existing professional PDF generator, Weekly source data, Firebase logic, and inspection records are unchanged.
- The legacy `downloadPdf` function remains for compatibility but is not called by visible Generate PDF controls.

**Manual acceptance tests after deployment**
1. Android Chrome: Weekly -> Generate PDF -> native Save as PDF printer preview (Letter). No unsolicited download.
2. Android Chrome: Weekly -> Preview Report -> Generate PDF -> native Save as PDF.
3. Messenger WebView: Weekly -> Generate PDF -> open-in-Chrome guidance, not automatic PDF download.
4. iPhone Safari: Weekly -> Generate PDF -> Share -> Save to Files.
5. Monthly inspection PDF generation still works unchanged. Verify Weekly PDF formatting/page breaks with filled and blank checklists.

This patch does not edit security rules or Firestore data. Phone-level printing must be verified on real devices.
