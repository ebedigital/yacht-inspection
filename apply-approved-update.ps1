$ErrorActionPreference='Stop'
try {
  $folder=$PSScriptRoot
  $monthly=Join-Path $folder 'monthly.html'
  $weekly=Join-Path $folder 'weekly.html'
  $addon=Join-Path $folder 'cy-clean-menu.js'
  if (!(Test-Path $monthly) -or !(Test-Path $weekly) -or !(Test-Path $addon)) { throw 'Put all ZIP files in the ROOT yacht-inspection folder (monthly.html and weekly.html must be here).' }
  $utf8=New-Object System.Text.UTF8Encoding($false)
  $m=[IO.File]::ReadAllText($monthly,[Text.Encoding]::UTF8)
  $w=[IO.File]::ReadAllText($weekly,[Text.Encoding]::UTF8)
  if (!$m.Contains('function activeSections()') -or !$m.Contains('function renderBoatEditor()') -or !$m.Contains('function addExtraCheck()')) {throw 'Monthly source is not the expected custom-section version. No changes made.'}
  if (!$w.Contains('cyUnifiedNavigation') -and !$w.Contains('cy-nav-in-menu.js')) { throw 'Weekly HTML unexpected. No changes made.' }
  $origM=$m;$origW=$w
  # Add a separate, late-loading menu enhancer. Idempotent.
  $loader='<script defer src="./cy-clean-menu.js?v=1"></script>'
  foreach($name in @('m','w')){
    if($name -eq 'm'){$s=$m}else{$s=$w}
    if(!$s.Contains('cy-clean-menu.js')){
      if(!$s.Contains('</body></html>')){throw "Missing closing document tag in $name"}
      $s=$s.Replace('</body></html>',$loader+"`n</body></html>")
    }
    if($name -eq 'm'){$m=$s}else{$w=$s}
  }
  # Always hide ALL app chrome in client PDFs, including cloud sync box.
  $printCss='<style id="cy-approved-print-hide">@media print{#cyUnifiedNavigation,#cyNextCloudPanel,#cy-mobile-logout{display:none!important}}</style>'
  if(!$m.Contains('cy-approved-print-hide')){$m=$m.Replace('</head>',$printCss+'</head>')}
  if(!$w.Contains('cy-approved-print-hide')){$w=$w.Replace('</head>',$printCss+'</head>')}
  # Replace existing display-only helper if previous numbering patch already ran.
  $helper=@'
// CY active-checkpoint sequential *display* numbers; storage IDs never change.
// Order is the order in which users see sections/rows in the form and PDF.
function cyDisplayCheckpointNo(id){
 const ordered=activeSections().flatMap(([,rows])=>rows.map(([itemId])=>Number(itemId)));
 const i=ordered.indexOf(Number(id));return i>=0?i+1:id;
}
function cyManageDisplayCheckpointNo(id){
 const cfg=boatCatalog[$('manageBoat').value];if(!cfg)return id;
 const names=[...sectionsData.map(([name])=>name),...(cfg.customSections||[])];
 const disabled=new Set(cfg.disabledIds||[]);const ordered=[];
 for(const section of names){
  const core=sectionsData.find(([name])=>name===section);
  if(core)for(const [itemId] of core[1])if(!disabled.has(itemId))ordered.push(Number(itemId));
  for(const item of cfg.customItems||[])if(item.section===section)ordered.push(Number(item.id));
 }
 const i=ordered.indexOf(Number(id));return i>=0?i+1:id;
}
'@
  $start=$m.IndexOf('function cyDisplayCheckpointNo(')
  if($start -ge 0){
    $end=$m.IndexOf('function itemHTML(item)', $start)
    if($end -lt 0){throw 'Could not safely locate current display numbering block.'}
    $m=$m.Substring(0,$start)+$helper+"`n"+$m.Substring($end)
  } else {
    $anchor='function itemHTML(item)'
    if(!$m.Contains($anchor)){throw 'Could not find checkpoint renderer.'}
    $m=$m.Replace($anchor,$helper+"`n"+$anchor)
  }
  $m=$m.Replace('${String(item.id).padStart(2,''0'')}','${String(cyDisplayCheckpointNo(item.id)).padStart(2,''0'')}')
  $m=$m.Replace('<tr><td>${id}</td><td>${escapeHtml(it.name)}','<tr><td>${cyDisplayCheckpointNo(id)}</td><td>${escapeHtml(it.name)}')
  $m=$m.Replace('<span>#${x.id} ${escapeHtml(x.name)}','<span>#${cyManageDisplayCheckpointNo(x.id)} ${escapeHtml(x.name)}')
  if(!$m.Contains('${cyDisplayCheckpointNo(id)}') -or !$m.Contains('${String(cyDisplayCheckpointNo(item.id))')){throw 'Numbering patch did not match PDF or form. No files written.'}
  # Ho'okipa reset is a *confirmable action* in the editor, never an automatic delete.
  if(!$m.Contains('function cyResetHookipaCustomAdditions()')){
    $reset=@'
function cyResetHookipaCustomAdditions(){
 const name=$('manageBoat').value;
 if(!/^ho[’']?okipa$/i.test(name)){alert('Select Ho’okipa first.');return;}
 const cfg=boatCatalog[name];if(!cfg)return;
 const sections=(cfg.customSections||[]).length,items=(cfg.customItems||[]).length;
 if(!sections&&!items){alert('Ho’okipa has no custom additions to remove.');return;}
 if(state.boat===name&&Object.keys(state.values||{}).length){alert('Save or back up the active Ho’okipa inspection first, then start a new inspection before resetting custom items.');return;}
 if(!confirm('Remove '+sections+' custom section(s) and '+items+' custom checkpoint(s) from Ho’okipa ONLY?\n\nThis keeps original master checklist selections and historical cloud inspection reports.\n\nExport Boat List as backup first.'))return;
 cfg.customSections=[];cfg.customItems=[];
 persistBoats();renderBoatEditor();refreshSelectedBoat();
 alert('Ho’okipa custom additions cleared locally. Check Cloud sync status to confirm Firebase update before using another device.');
}
'@
    $anchor='function addManagedBoat()'
    if(!$m.Contains($anchor)){throw 'Cannot find safe insertion point for Hookipa reset.'}
    $m=$m.Replace($anchor,$reset+"`n"+$anchor)
  }
  $needle='${customSectionsHtml}'
  $resetBtn=@'
${/^ho[’']?okipa$/i.test(name)?'<button type="button" onclick="cyResetHookipaCustomAdditions()" style="margin:8px 0;border:1px solid #c74652;color:#fff;background:#5b2330">Reset Ho’okipa Custom Additions</button>':''}
'@
  # Avoid inserting into the reset function; only one template spot.
  if(!$m.Contains('onclick="cyResetHookipaCustomAdditions()"')){
    if(!$m.Contains($needle)){throw 'Cannot find checklist-editor custom section controls.'}
    $m=$m.Replace($needle,$needle+"`n "+$resetBtn)
  }
  # Validate before writing and create rollback files.
  $backupDir=Join-Path $folder ('cy-approved-backup-'+(Get-Date -Format 'yyyyMMdd_HHmmss'))
  New-Item -ItemType Directory -Path $backupDir -Force|Out-Null
  Copy-Item $monthly (Join-Path $backupDir 'monthly.html')
  Copy-Item $weekly (Join-Path $backupDir 'weekly.html')
  if($m -ne $origM){[IO.File]::WriteAllText($monthly,$m,$utf8)}
  if($w -ne $origW){[IO.File]::WriteAllText($weekly,$w,$utf8)}
  Write-Host 'SUCCESS: Monthly/Weekly hamburger navigation and PDF hiding updated.' -ForegroundColor Green
  Write-Host 'SUCCESS: Monthly display numbering fixed (no internal IDs changed).' -ForegroundColor Green
  Write-Host 'Hookipa: Reset Custom Additions button added to Monthly Boat Management.' -ForegroundColor Yellow
  Write-Host 'NO Hookipa records have been deleted. Click the button yourself when ready.'
  Write-Host ('Backup folder: '+$backupDir)
  Write-Host 'Test in VS Code Live Server before GitHub commit and push.'
}catch{
  Write-Host ('FAILED: '+$_.Exception.Message) -ForegroundColor Red
  exit 1
}
