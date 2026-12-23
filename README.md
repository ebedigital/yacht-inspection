# CY Weekly Inspection — Mobile Preview Fix (Dec 23, 2026)

Replace only `fleet-weekly.html` in `ebedigital/yacht-inspection`. Commit and push in GitHub Desktop.

Changes:
- Preview Report now loads the existing HTML report into an iframe via `srcdoc`, avoiding embedded blob-PDF rendering failures in Messenger Android WebViews.
- Polished HTML report preview styling to match Monthly-like branding, sections and tables.
- Preview modal button says Generate PDF and calls the same device-aware handler as the main Generate PDF action.
- Android retains native print -> Save as PDF; iOS retains share -> Save to Files; desktop retains PDF download.
- All saved inspection answers, Firebase code/rules and checklist templates are untouched.

Manual verification after deployment:
1. Messenger Android: Weekly > Preview Report displays full report, no white blank frame.
2. Android Chrome: Preview > Generate PDF opens native Print / Save as PDF.
3. iPhone Safari: Preview > Generate PDF opens Share / Save to Files.
4. Desktop: Preview and Generate PDF both work.
5. Test Nauti Time and a boat with a recorded Not Satisfactory finding; inspect PDF and preview.

Limitations: Native webview rendering / actual phone print dialogs were not automatically tested here. Weekly Firebase writes remain restricted by published rules.
