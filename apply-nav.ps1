$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$pages = @('monthly.html','weekly.html')
$plugin = Join-Path $root 'cy-nav-in-menu.js'
if (-not (Test-Path $plugin)) { throw 'Missing cy-nav-in-menu.js. Keep all ZIP files together.' }
foreach ($page in $pages) {
  if (-not (Test-Path (Join-Path $root $page))) { throw "Missing $page. Copy these files into the yacht-inspection repository root." }
}
$stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$backup = Join-Path $root ("cy-navigation-backup-" + $stamp)
New-Item -ItemType Directory -Path $backup | Out-Null
foreach ($page in $pages) { Copy-Item (Join-Path $root $page) (Join-Path $backup $page) }
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
foreach ($page in $pages) {
  $path = Join-Path $root $page
  $html = [System.IO.File]::ReadAllText($path)
  if ($html -match 'src=["'']\./cy-nav-in-menu\.js') {
    Write-Host "Already updated: $page" -ForegroundColor Yellow
    continue
  }
  $at = $html.LastIndexOf('</body>', [System.StringComparison]::OrdinalIgnoreCase)
  if ($at -lt 0) { throw "Cannot find closing body tag in $page. Backup saved in $backup" }
  $tag = '<script defer src="./cy-nav-in-menu.js"></script>' + "`r`n"
  $updated = $html.Insert($at, $tag)
  [System.IO.File]::WriteAllText($path, $updated, $utf8NoBom)
  Write-Host "Updated: $page" -ForegroundColor Green
}
Write-Host "SUCCESS: Navigation links will move to the hamburger / header action menu." -ForegroundColor Green
Write-Host "Original HTML backups: $backup"
Write-Host 'Only local HTML files were changed. Firebase and live GitHub were NOT modified.'
