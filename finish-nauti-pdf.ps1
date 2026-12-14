$ErrorActionPreference = 'Stop'
try {
    $folder = $PSScriptRoot
    $target = Join-Path $folder 'monthly.html'
    $codePath = Join-Path $folder 'nauti-compact-code.txt'
    if (-not (Test-Path -LiteralPath $target)) { throw 'monthly.html not found. Place these three files beside monthly.html.' }
    if (-not (Test-Path -LiteralPath $codePath)) { throw 'nauti-compact-code.txt not found.' }
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    $html = [System.IO.File]::ReadAllText($target, [System.Text.Encoding]::UTF8)
    $templateMarker = '// Nauti Time template'
    $pdfMarker = 'function cyNautiCompactPDF(preview=false){'
    $pdfAnchor = 'function generatePDF(preview=false){'
    if (-not $html.Contains($templateMarker)) {
        throw 'Nauti Time template not found in monthly.html. Do not use this finish-only installer; send us the complete error and current file.'
    }
    if ($html.Contains($pdfMarker)) {
        Write-Host 'SUCCESS: Compact PDF already installed. No additional changes.' -ForegroundColor Green
        exit 0
    }
    if (-not $html.Contains($pdfAnchor)) { throw 'Could not find original generatePDF function. No changes saved.' }
    $code = [System.IO.File]::ReadAllText($codePath, [System.Text.Encoding]::UTF8)
    if (-not $code.Contains($pdfMarker)) { throw 'Compact PDF source file invalid. No changes saved.' }
    $replacement = "function generatePDF(preview=false){if((document.getElementById('boat')?.value||state.boat||'').trim().toLowerCase()==='nauti time')return cyNautiCompactPDF(preview);"
    $patched = $html.Replace($pdfAnchor, $code + "`r`n" + $replacement)
    if (-not $patched.Contains($pdfMarker)) { throw 'Patch could not be verified in memory. No changes saved.' }
    $backup = Join-Path $folder ('monthly.html.backup-before-compact-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
    [System.IO.File]::WriteAllText($backup, $html, $utf8)
    [System.IO.File]::WriteAllText($target, $patched, $utf8)
    Write-Host 'SUCCESS: Nauti Time compact PDF preview installed in monthly.html.' -ForegroundColor Green
    Write-Host ('Backup: ' + $backup)
    Write-Host 'Select Nauti Time and test Preview PDF with zero checked items.'
    Write-Host 'This does not change Firebase or other yacht configurations.'
}
catch {
    Write-Host ('FAILED: ' + $_.Exception.Message) -ForegroundColor Red
    exit 1
}
