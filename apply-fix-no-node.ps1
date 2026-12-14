$ErrorActionPreference = 'Stop'
$base = Split-Path -Parent $MyInvocation.MyCommand.Path
$names = @('monthly.html','weekly.html','cloud-next.js')
function DecompressText([string]$base64) {
    $bytes = [Convert]::FromBase64String($base64)
    $memory = New-Object System.IO.MemoryStream(,$bytes)
    $inflate = New-Object System.IO.Compression.DeflateStream($memory, [System.IO.Compression.CompressionMode]::Decompress)
    $out = New-Object System.IO.MemoryStream
    $inflate.CopyTo($out)
    $inflate.Dispose(); $memory.Dispose()
    return [Text.Encoding]::UTF8.GetString($out.ToArray())
}
$css = DecompressText 'bVFNb8IwDP0rmbZJDK3jQ9M0pZdJmzgipGk3LqY11CN1oiQtZRX/fQkMVgEXy3nvKe/ZnvOgL+7aEuwa7U4KhppW4EmzcB62TkANpGChUCwqLxhrtEKHoiJJ7Axme3Wm2VutnNBWGEvsIytmHxP3JPqDOd9m2y+mJWE+PVm0RjuKjQxenrIbKo22HtinllaFl1B53QEX2ntdnqMhBF5IfxLiHBs56mAbyn0hS2iSGBYDEvsDmoHKeqPh8F4kYjw0zUPg7IpYjl5NIy5yNIkrINcbyZqxw3xXztNyezSQWShoO4LdnN9KzAl6/94vw2jYXt3QUmGQWTAylothrsU+fhvhrvO1/wW0JXFS4H7dz2PTpDk5E44riRUxJjFACopWnJDH0v2NlO5OkxzOfTX+YwCn2Ph3pat8BowqIvvXJ9Q4QcwXkK3bo+fZNncimPwC'
$newHandler = DecompressText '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'
try {
    foreach ($name in $names) {
      if (-not (Test-Path (Join-Path $base $name))) {
        throw "Missing $name. Place this fix and the CMD file beside monthly.html, weekly.html and cloud-next.js in the repository root."
      }
    }
    $original = @{}
    $patched = @{}
    foreach ($name in $names) {$original[$name] = [System.IO.File]::ReadAllText((Join-Path $base $name),[Text.Encoding]::UTF8)}
    $marker = 'CY_NAV_PRINT_FIX_2026_12'
    foreach ($name in @('monthly.html','weekly.html')) {
      $s = $original[$name]
      if ($s.Contains($marker)) {$patched[$name]=$s;continue}
      if (-not $s.Contains('id="cyUnifiedNavigation"') -or -not $s.Contains('</style>') -or -not $s.Contains('id="cySaveRecord"')) {
        throw "Unexpected $name layout; no files modified."
      }
      $pos=$s.IndexOf('</style>')
      $patched[$name]=$s.Substring(0,$pos)+$css+'</style>'+$s.Substring($pos+8)
    }
    $s = $original['cloud-next.js']
    if ($s.Contains('CY_SAFE_CLOUD_SAVE_2026_12')) {$patched['cloud-next.js']=$s}
    else {
      $oldImport='import { getFirestore, doc, collection, onSnapshot, getDoc, setDoc, addDoc, serverTimestamp }'
      $newImport='import { getFirestore, doc, collection, onSnapshot, getDoc, getDocFromServer, setDoc, addDoc, serverTimestamp }'
      $anchor="saveButton?.addEventListener('click', async () => {"
      if (-not $s.Contains($oldImport)) {throw 'Unexpected cloud-next.js import list. No files modified.'}
      $s=$s.Replace($oldImport,$newImport)
      $index=$s.LastIndexOf($anchor)
      if ($index -lt 0 -or $s.Substring($index).Contains('onAuthStateChanged(')) {throw 'Unexpected cloud save handler. No files modified.'}
      $patched['cloud-next.js']=$s.Substring(0,$index)+$newHandler+"`n"
    }
    $changed=@($names | Where-Object {$patched[$_] -cne $original[$_]})
    if ($changed.Count -eq 0) {Write-Host 'Already patched; nothing to change.' -ForegroundColor Green;exit 0}
    $stamp=Get-Date -Format 'yyyyMMdd_HHmmss'
    $backup=Join-Path $base ('cy-fix-backup-'+$stamp)
    New-Item -Path $backup -ItemType Directory -ErrorAction Stop | Out-Null
    $encoding = New-Object Text.UTF8Encoding($false)
    foreach ($name in $names) {
       [System.IO.File]::WriteAllText((Join-Path $backup $name),$original[$name],$encoding)
    }
    foreach ($name in $changed) {
       [System.IO.File]::WriteAllText((Join-Path $base $name),$patched[$name],$encoding)
    }
    Write-Host ('SUCCESS: Updated '+$changed.Count+' file(s).') -ForegroundColor Green
    Write-Host ('Backups saved in: '+$backup)
    Write-Host 'No Node.js required. No Firebase setup or cloud data was modified.'
    Write-Host 'Review and test in Live Server before committing or pushing.'
} catch {
    Write-Host ('STOPPED: '+$_.Exception.Message) -ForegroundColor Red
    exit 1
}
