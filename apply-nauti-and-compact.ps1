$ErrorActionPreference = 'Stop'
try {
  $folder = $PSScriptRoot
  $target = Join-Path $folder 'monthly.html'
  $presetInstaller = Join-Path $folder 'apply-nauti-time.ps1'
  $jsPath = Join-Path $folder 'nauti-compact-code.txt'
  if (!(Test-Path -LiteralPath $target)) { throw 'monthly.html not found. Copy ALL extracted installer files into the yacht-inspection root folder.' }
  if (!(Test-Path -LiteralPath $jsPath)) { throw 'nauti-compact-code.txt missing.' }
  $utf8 = New-Object System.Text.UTF8Encoding($false)
  $html = [System.IO.File]::ReadAllText($target, [System.Text.Encoding]::UTF8)
  $backup = Join-Path $folder ('monthly.html.backup-nauti-compact-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
  [System.IO.File]::WriteAllText($backup, $html, $utf8)
  $presetMarker = '// Nauti Time template — October 2026 prior-management inspection adapted for CY monthly app.'
  if (!$html.Contains($presetMarker)) {
    if (!(Test-Path -LiteralPath $presetInstaller)) { throw 'apply-nauti-time.ps1 missing.' }
    & $presetInstaller
    if ($LASTEXITCODE -ne 0) { throw 'Nauti Time preset installer failed.' }
    $html = [System.IO.File]::ReadAllText($target, [System.Text.Encoding]::UTF8)
    if (!$html.Contains($presetMarker)) { throw 'Nauti Time template was not inserted. No PDF changes made.' }
  }
  $prefix = 'function generatePDF(preview=false){'
  $replacement = "function generatePDF(preview=false){if((document.getElementById('boat')?.value||state.boat||'').trim().toLowerCase()==='nauti time')return cyNautiCompactPDF(preview);"
  $marker = 'function cyNautiCompactPDF(preview=false){'
  if ($html.Contains($marker)) {
    Write-Host 'SUCCESS: Nauti Time compact print is already installed. No duplicate changes.' -ForegroundColor Green
    exit 0
  }
  if (!$html.Contains($prefix)) { throw 'Original generatePDF function not found. This app version needs manual review.' }
  $code = [System.IO.File]::ReadAllText($jsPath, [System.Text.Encoding]::UTF8)
  if (!$code.Contains($marker)) { throw 'Compact print code is incomplete.' }
  $html = $html.Replace($prefix, $code + "`r`n" + $replacement)
  [System.IO.File]::WriteAllText($target, $html, $utf8)
  Write-Host 'SUCCESS: Nauti Time template installer + compact blank PDF preview added to monthly.html.' -ForegroundColor Green
  Write-Host ('Backup: ' + $backup)
  Write-Host 'Open Monthly > Manage Boats & Checklists > Add / Update Nauti Time Template.'
  Write-Host 'Test PDF Preview with Nauti Time selected and ZERO checked items.'
  Write-Host 'Existing other yacht checklists and Firestore are not changed until you click the preset button and cloud sync finishes.'
} catch {
  Write-Host ('FAILED: ' + $_.Exception.Message) -ForegroundColor Red
  exit 1
}
