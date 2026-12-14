$ErrorActionPreference = 'Stop'
try {
  $folder = Split-Path -Parent $MyInvocation.MyCommand.Path
  $target = Join-Path $folder 'cloud-next.js'
  if (-not (Test-Path -LiteralPath $target)) { throw 'cloud-next.js not found. Copy this installer into the yacht-inspection folder.' }
  $source = [System.IO.File]::ReadAllText($target, [System.Text.Encoding]::UTF8)
  $marker = 'CY_GREEN_VERIFIED_PANEL_V2'
  if ($source.Contains($marker)) { Write-Host 'ALREADY UPDATED: Green confirmation is installed.' -ForegroundColor Green; exit 0 }
  $old = "    alert('Inspection saved. Record ID: ' + result.id + '\nPDFs are generated locally.');"
  if (-not $source.Contains($old)) { throw 'The existing save confirmation differs from the expected code. No files changed. Please send cloud-next.js for a tailored patch.' }
  $importOld = 'setDoc, addDoc, serverTimestamp'
  $importNew = 'setDoc, addDoc, getDocFromServer, serverTimestamp'
  if (-not $source.Contains($importOld)) { throw 'Firestore imports differ from the expected version. No files changed.' }
  $replacement = @'
    // CY_GREEN_VERIFIED_PANEL_V2: only show verified success after a server read.
    let serverVerified = false;
    try {
      const confirmed = await getDocFromServer(doc(db, 'inspections', result.id));
      serverVerified = confirmed.exists();
    } catch (verificationError) {
      console.warn('Inspection created, but server verification was unavailable:', verificationError);
    }
    const existingNotice = document.getElementById('cyGreenInspectionNotice');
    if (existingNotice) existingNotice.remove();
    const notice = document.createElement('section');
    notice.id = 'cyGreenInspectionNotice';
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    notice.style.cssText = 'margin:14px 0;padding:15px;border-radius:10px;border:1px solid ' + (serverVerified ? '#1b966d' : '#b98936') + ';background:#111e2d;color:#eaf3ff;line-height:1.55;';
    const heading = document.createElement('div');
    heading.style.cssText = 'font-weight:800;color:' + (serverVerified ? '#25c894' : '#efbf61') + ';margin-bottom:5px;';
    heading.textContent = serverVerified ? '✓ INSPECTION SAVED & VERIFIED' : 'INSPECTION SAVED — VERIFICATION PENDING';
    const detail = document.createElement('div');
    detail.textContent = serverVerified ? 'Saved to Firebase successfully. Record ID: ' + result.id : 'Firebase returned a record ID, but server verification is unavailable. Please check the Dashboard before trying to save again. Record ID: ' + result.id;
    const help = document.createElement('div');
    help.textContent = 'You can now view or generate the report from the dashboard.';
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;';
    const view = document.createElement('a');
    view.textContent = 'View Saved Report';
    view.href = './report-viewer.html?id=' + encodeURIComponent(result.id);
    view.style.cssText = 'display:inline-block;padding:10px 14px;background:#286857;border:1px solid #409f84;border-radius:7px;color:white;text-decoration:none;font-weight:700;';
    const dashboard = document.createElement('a');
    dashboard.textContent = 'Go to Dashboard';
    dashboard.href = './index.html';
    dashboard.style.cssText = 'display:inline-block;padding:10px 14px;background:#1d3046;border:1px solid #536680;border-radius:7px;color:white;text-decoration:none;font-weight:700;';
    actions.append(view, dashboard);
    notice.append(heading, detail, help, actions);
    const host = panel || saveButton.parentElement || document.body;
    host.append(notice);
    notice.scrollIntoView({behavior:'smooth',block:'nearest'});
'@
  $newText = $source.Replace($importOld, $importNew).Replace($old, $replacement.TrimEnd("`r", "`n"))
  if ($newText -eq $source) { throw 'No change applied.' }
  $backup = Join-Path $folder ('cloud-next.js.backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
  [System.IO.File]::Copy($target, $backup, $false)
  [System.IO.File]::WriteAllText($target, $newText, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host 'SUCCESS: Green save confirmation installed in cloud-next.js.' -ForegroundColor Green
  Write-Host ('Backup: ' + $backup)
  Write-Host 'Test with Live Server, refresh with Ctrl+Shift+R, and save one Test Boat inspection.'
} catch {
  Write-Host ('FAILED: ' + $_.Exception.Message) -ForegroundColor Red
  exit 1
}
