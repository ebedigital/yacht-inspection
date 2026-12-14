$ErrorActionPreference='Stop'
try {
 $folder=$PSScriptRoot
 $target=Join-Path $folder 'monthly.html'
 if(!(Test-Path -LiteralPath $target)){throw 'monthly.html not found; put installer in yacht-inspection folder.'}
 $utf8=New-Object System.Text.UTF8Encoding($false)
 $html=[System.IO.File]::ReadAllText($target,[System.Text.Encoding]::UTF8)
 $marker='// Nauti Time template — October 2026 prior-management inspection adapted for CY monthly app.'
 if($html.Contains($marker)){Write-Host 'Nauti Time template is already installed. No changes made.' -ForegroundColor Yellow;exit 0}
 $anchor='function addManagedBoat(){'
 $button='<button type="button" onclick="cyInstallNautiTimeTemplate()" style="margin:9px 0;border-color:#5dbea1">＋ Add / Update Nauti Time Template (94 checkpoints)</button>'
 $needle='<div id="boatEditor"></div>'
 if(!$html.Contains($anchor) -or !$html.Contains($needle) -or !$html.Contains('const sectionsData=')){throw 'Unexpected monthly.html version; no changes made. Use the latest source and request an updated installer.'}
 $backup=Join-Path $folder ('monthly.html.backup-before-nauti-'+(Get-Date -Format 'yyyyMMdd-HHmmss'))
 [System.IO.File]::WriteAllText($backup,$html,$utf8)
 $html=$html.Replace($needle,$button+$needle)
 $code=@'
// Nauti Time template — October 2026 prior-management inspection adapted for CY monthly app.
// Manual, boat-specific setup. No data is changed merely by loading this file.
function cyInstallNautiTimeTemplate(){
  const name=Object.keys(boatCatalog).find(n=>n.toLowerCase()==='nauti time')||'Nauti Time';
  const existing=boatCatalog[name];
  const points=NAUTI_TIME_MONTHLY_POINTS;
  if(points.length!==94 || new Set(points.map(x=>x.section)).size!==10){
    alert('Nauti Time preset validation failed; no changes made.');return;
  }
  if(existing && state.boat===name && window.cyInspectionUnsaved?.()){
    alert('Save Draft or backup the current Nauti Time inspection before changing its checklist.');return;
  }
  const msg=existing
   ? 'Replace the Nauti Time checklist with 94 proposed checkpoints in 10 sections?\n\nExisting Nauti Time checklist customizations will be replaced, but saved inspection history is unchanged.\nExport Boat List first if you need a backup.'
   : 'Add Nauti Time with the 94 proposed Monthly checkpoints in 10 sections?\nOther yachts will not be affected.';
  if(!confirm(msg))return;
  const old=existing?JSON.parse(JSON.stringify(existing)):null;
  const next=Math.max(999,...Object.values(boatCatalog).flatMap(b=>(b.customItems||[]).map(x=>Number(x.id)||0)))+1;
  const masterIds=masterItems.map(x=>x.id);
  const customSections=[...new Set(points.map(x=>x.section))];
  const customItems=points.map((x,i)=>({id:next+i,name:x.name,mode:x.mode,section:x.section}));
  boatCatalog[name]={disabledIds:masterIds,customSections,customItems};
  if(!persistBoats()){
    if(old)boatCatalog[name]=old;else delete boatCatalog[name];
    return;
  }
  renderBoatEditor();
  if($('manageBoat')){$('manageBoat').value=name;renderBoatEditor();}
  refreshSelectedBoat();
  alert('Nauti Time template added locally: 94 proposed checkpoints in 10 sections.\n\nCheck Cloud sync status for Firebase save confirmation. Review applicability and numeric-reading requirements with Sheree before live inspections.');
}
const NAUTI_TIME_MONTHLY_POINTS=[{"section":"Engine Room — Port & Starboard","name":"Engine operating hours","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Engine oil level & condition","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Engine coolant level","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Drive / transmission fluid level","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Engine belt condition","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Hoses & clamps","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Mercathode condition","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Primary fuel filter condition","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Engine mounts","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"RPM at idle","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Oil pressure","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Engine temperature","mode":"dual"},{"section":"Engine Room — Port & Starboard","name":"Engine battery voltage","mode":"dual"},{"section":"Generator","name":"Generator operating hours","mode":"single"},{"section":"Generator","name":"Oil level & condition","mode":"single"},{"section":"Generator","name":"Coolant level","mode":"single"},{"section":"Generator","name":"Belt condition","mode":"single"},{"section":"Generator","name":"Hoses & clamps","mode":"single"},{"section":"Generator","name":"Thru-hull valve / exercise","mode":"single"},{"section":"Generator","name":"Raw-water strainer","mode":"single"},{"section":"Generator","name":"Fuel filter","mode":"single"},{"section":"Generator","name":"Generator mounts","mode":"single"},{"section":"Engine Room — Additional Systems","name":"Engine hatches / seals","mode":"single"},{"section":"Engine Room — Additional Systems","name":"Steering system","mode":"single"},{"section":"Engine Room — Additional Systems","name":"Engine room fire extinguisher","mode":"single"},{"section":"Engine Room — Additional Systems","name":"Fuel tank fittings","mode":"single"},{"section":"Engine Room — Additional Systems","name":"Transom zincs","mode":"single"},{"section":"Engine Room — Additional Systems","name":"Shore power","mode":"single"},{"section":"Engine Room — Additional Systems","name":"Fresh water tank level","mode":"single"},{"section":"Engine Room — Additional Systems","name":"Black water tank level","mode":"single"},{"section":"Engine Room — Additional Systems","name":"STBD battery voltage","mode":"single"},{"section":"Engine Room — Additional Systems","name":"PORT battery voltage","mode":"single"},{"section":"Engine Room — Additional Systems","name":"House battery voltage","mode":"single"},{"section":"Engine Room — Additional Systems","name":"Thruster battery voltage","mode":"single"},{"section":"Bilge — Forward & Aft","name":"Forward bilge condition / water level","mode":"single"},{"section":"Bilge — Forward & Aft","name":"Forward bilge pump test","mode":"single"},{"section":"Bilge — Forward & Aft","name":"Forward bilge alarm test","mode":"single"},{"section":"Bilge — Forward & Aft","name":"Aft bilge condition / water level","mode":"single"},{"section":"Bilge — Forward & Aft","name":"Aft bilge pump test","mode":"single"},{"section":"Bilge — Forward & Aft","name":"Aft bilge alarm test","mode":"single"},{"section":"Salon & Galley","name":"Galley general condition","mode":"single"},{"section":"Salon & Galley","name":"Faucet and sink","mode":"single"},{"section":"Salon & Galley","name":"Fire extinguisher","mode":"single"},{"section":"Salon & Galley","name":"Overhead lights","mode":"single"},{"section":"Salon & Galley","name":"V-berth condition","mode":"single"},{"section":"Salon & Galley","name":"TV","mode":"single"},{"section":"Salon & Galley","name":"Stereo","mode":"single"},{"section":"Salon & Galley","name":"Microwave","mode":"single"},{"section":"Salon & Galley","name":"Refrigerator","mode":"single"},{"section":"Salon & Galley","name":"Sliding door","mode":"single"},{"section":"Helm & Navigation","name":"Dash and displays","mode":"single"},{"section":"Helm & Navigation","name":"Helm seat","mode":"single"},{"section":"Helm & Navigation","name":"Navigation lights","mode":"single"},{"section":"Helm & Navigation","name":"Simrad displays","mode":"single"},{"section":"Helm & Navigation","name":"Compass","mode":"single"},{"section":"Helm & Navigation","name":"Windlass","mode":"single"},{"section":"Helm & Navigation","name":"Anchor and chain","mode":"single"},{"section":"Helm & Navigation","name":"GPS","mode":"single"},{"section":"Helm & Navigation","name":"Depth sounder","mode":"single"},{"section":"Helm & Navigation","name":"Horn","mode":"single"},{"section":"Helm & Navigation","name":"Bilge switch","mode":"single"},{"section":"Helm & Navigation","name":"VHF radio","mode":"single"},{"section":"Helm & Navigation","name":"Engine blowers","mode":"single"},{"section":"Helm & Navigation","name":"Autopilot","mode":"single"},{"section":"Helm & Navigation","name":"Fire extinguisher","mode":"single"},{"section":"Helm & Navigation","name":"Windshield wipers","mode":"single"},{"section":"Helm & Navigation","name":"Windshield washer","mode":"single"},{"section":"Helm & Navigation","name":"Helm lights","mode":"single"},{"section":"Helm & Navigation","name":"Underwater lights","mode":"single"},{"section":"Helm & Navigation","name":"Stereo","mode":"single"},{"section":"Helm & Navigation","name":"Thruster","mode":"single"},{"section":"Cockpit & Exterior","name":"Cockpit seating","mode":"single"},{"section":"Cockpit & Exterior","name":"Cockpit table","mode":"single"},{"section":"Cockpit & Exterior","name":"Decking","mode":"single"},{"section":"Cockpit & Exterior","name":"Swim platform pump, fittings & operation","mode":"single"},{"section":"Cockpit & Exterior","name":"Swim ladder","mode":"single"},{"section":"Cockpit & Exterior","name":"Boarding gate","mode":"single"},{"section":"Cockpit & Exterior","name":"Gelcoat condition","mode":"single"},{"section":"Cockpit & Exterior","name":"Dock lines secured","mode":"single"},{"section":"Cockpit & Exterior","name":"Canvas secured","mode":"single"},{"section":"Safety Equipment","name":"Life jacket count / condition","mode":"single"},{"section":"Safety Equipment","name":"Type IV throwable","mode":"single"},{"section":"Safety Equipment","name":"Flare kit condition & expiration","mode":"single"},{"section":"Safety Equipment","name":"Rules of the Road onboard","mode":"single"},{"section":"Head & Fresh Water","name":"Toilet / head function","mode":"single"},{"section":"Head & Fresh Water","name":"Shower and sump","mode":"single"},{"section":"Head & Fresh Water","name":"Head lights","mode":"single"},{"section":"Head & Fresh Water","name":"Faucet and sink","mode":"single"},{"section":"Head & Fresh Water","name":"Vanity condition","mode":"single"},{"section":"Air Conditioning & Water Heater","name":"Water heater","mode":"single"},{"section":"Air Conditioning & Water Heater","name":"HVAC cooling function","mode":"single"},{"section":"Air Conditioning & Water Heater","name":"HVAC heating function","mode":"single"},{"section":"Air Conditioning & Water Heater","name":"AC thru-hull valve / exercise","mode":"single"},{"section":"Air Conditioning & Water Heater","name":"AC raw-water strainer","mode":"single"}];
'@
 $html=$html.Replace($anchor, $code+"`r`n"+$anchor)
 [System.IO.File]::WriteAllText($target,$html,$utf8)
 Write-Host 'SUCCESS: Nauti Time template installer added to monthly.html.' -ForegroundColor Green
 Write-Host ('Backup created: '+$backup)
 Write-Host 'Open Monthly > Manage Boats & Checklists and click Add / Update Nauti Time Template.'
 Write-Host 'This only changes the app code; it does NOT modify Firebase until you press the button and cloud sync succeeds.'
} catch {
 Write-Host ('FAILED: '+$_.Exception.Message) -ForegroundColor Red
 exit 1
}
