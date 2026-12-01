// Standalone, read-only historical report renderer.
// Reads only users/{uid} and inspections/{recordId}; NO Firestore writes or localStorage access.
import './firebase-cloud.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import {getFirestore,doc,getDoc} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';

const auth=getAuth(),db=getFirestore(),status=document.getElementById('viewerStatus');
const host=document.getElementById('reportBody'),printButton=document.getElementById('printReport');
const downloadButton=document.getElementById('downloadJson');
const params=new URLSearchParams(location.search),id=params.get('id'),printOnLoad=params.get('print')==='1';
let current=null,attemptedPrint=false;
const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const lines=value=>esc(value).replace(/\n/g,'<br>');
const entries=v=>(v&&typeof v==='object'&&!Array.isArray(v))?v:{};
const itemIds=v=>String(v??'');
const key=(it,side)=>itemIds(it.id)+'_'+side;
const isProblem=v=>String(v?.status||'').toLowerCase()==='not satisfactory';
const serializable=it=>{const v={...it,recordId:id};return JSON.stringify(v,(k,value)=>value?.toDate?.() instanceof Date?value.toDate().toISOString():value,2)};
function failure(message){status.textContent=message;status.className='error';host.hidden=true;printButton.disabled=true;downloadButton.disabled=true;}
async function verifiedUser(user){const s=await getDoc(doc(db,'users',user.uid));const p=s.exists()?s.data():{};return p.active===true&&['admin','technician'].includes(p.role);}
function cell(value,mode){const str=String(value??'');if(!str)return 'Not checked';if(['hours','reading'].includes(mode))return esc(str)+' hrs';return esc(str);}
function weeklyEntry(d,it){const e=entries(d.values)[itemIds(it.id)];return entries(e);}
function monthlyEntry(d,it,side){return entries(entries(d.values)[key(it,side)]);}
function monthlySides(it){return ['dual','reading'].includes(it.mode)?['port','stbd']:it.mode==='portOnly'?['port']:['main'];}
function sectionList(d){const sections=new Map();
 for(const item of d.checklist){const section=String(item.section||'General');if(!sections.has(section))sections.set(section,[]);sections.get(section).push(item);}
 return [...sections.entries()];
}
function getFindings(d){
 const findings=[];
 for(const it of d.checklist){
  if(d.type==='weekly'){
   const e=weeklyEntry(d,it);
   if(isProblem(e))findings.push({section:it.section,item:it.name,side:'',notes:e.notes,priority:e.priority});
  }else for(const side of monthlySides(it)){
   const e=monthlyEntry(d,it,side);
   if(isProblem(e))findings.push({section:it.section,item:it.name,side:side==='main'?'General':side==='port'?'Port':'Starboard',notes:e.notes,priority:e.priority});
  }
 }
 return findings;
}
function photoList(d){
 // Current save snapshot has no explicit photo property. Only render images actually stored in record.
 const allowed=[];const candidates=[];
 if(Array.isArray(d.photos))candidates.push(...d.photos);
 if(Array.isArray(d.images))candidates.push(...d.images);
 for(const item of d.checklist){const v=entries(d.values)[itemIds(item.id)];
   if(v&&Array.isArray(v.photos))candidates.push(...v.photos.map(p=>({...((typeof p==='object'&&p)||{}),_label:item.name,raw:p})));
 }
 for(const p of candidates){
  const source=typeof p==='string'?p:(p?.dataUrl||p?.src||p?.url||p?.raw||'');
  // Never allow javascript:, filesystem:, external URLs, SVG data payloads or arbitrary HTML.
  if(typeof source==='string' && /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(source) && source.length<4000000){
   allowed.push({src:source,label:p?.caption||p?.label||p?._label||'Inspection photo'});
  }
 }
 return allowed;
}
async function loadOriginalLogo(type){
 // Reuse actual original embedded branding without editing original inspection HTML files.
 // If unavailable (e.g. offline), display a branded text fallback rather than a broken image.
 try{
  const name=type==='weekly'?'weekly.html':'monthly.html';
  const res=await fetch('./'+name,{cache:'force-cache'});
  if(!res.ok)return null;
  const html=await res.text();
  // Both existing source pages include the official Combined Yachting logo as an inline JPEG.
  const match=html.match(/<img[^>]+(?:class="(?:official-logo|logo)"|class='(?:official-logo|logo)')[^>]+src="(data:image\/jpeg;base64,[a-zA-Z0-9+/=]+)"/i)
          ||html.match(/src="(data:image\/jpeg;base64,[a-zA-Z0-9+/=]+)"/i);
  return match?.[1]||null;
 }catch{return null;}
}
function weeklyTable(rows,d){return `<table><thead><tr><th style="width:7%">#</th><th style="width:42%">Checkpoint</th><th style="width:20%">Result / Reading</th><th>Notes / Recommendations</th></tr></thead><tbody>${rows.map(it=>{
 const e=weeklyEntry(d,it);
 const reading=it.mode==='dualpercent'?`Port: ${esc(e.port||'—')}% / Stbd: ${esc(e.stbd||'—')}%`
   :it.mode==='dualhours'?`Port: ${esc(e.port||'—')} hrs / Stbd: ${esc(e.stbd||'—')} hrs`
   :it.mode==='genhours'?`${esc(e.reading||'—')} hrs`:'';
 const result=esc(e.status||'Not checked')+(reading?`<div class="report-note">${reading}</div>`:'');
 const note=[isProblem(e)?e.notes:'',e.observation].filter(Boolean).join(' | ');
 return `<tr><td>${esc(it.id)}</td><td>${esc(it.name)}</td><td>${result}</td><td>${lines(note)}</td></tr>`;
 }).join('')}</tbody></table>`;}
function monthlyTable(rows,d){return `<table><thead><tr><th style="width:6%">#</th><th style="width:38%">Inspection Item</th><th style="width:17%">Port / Result</th><th style="width:17%">Starboard</th><th>Notes / Recommendations</th></tr></thead><tbody>${rows.map(it=>{
 const dual=['dual','reading'].includes(it.mode);
 const firstSide=dual||it.mode==='portOnly'?'port':'main';
 const sideValue=side=>cell(monthlyEntry(d,it,side).status,it.mode);
 const note=monthlyEntry(d,it,'note').notes;
 const issueNotes=monthlySides(it).map(side=>{const e=monthlyEntry(d,it,side);return isProblem(e)?`${side==='main'?'':side.toUpperCase()+': '}${e.notes||''}`:''}).filter(Boolean).join(' | ');
 return `<tr><td>${esc(it.id)}</td><td>${esc(it.name)}</td><td>${sideValue(firstSide)}</td><td>${dual?sideValue('stbd'):'—'}</td><td>${lines([issueNotes,note].filter(Boolean).join(' | '))}</td></tr>`;
 }).join('')}</tbody></table>`;}
function renderReport(d,logo){
 const findings=getFindings(d),count=Array.isArray(d.checklist)?d.checklist.length:0;
 const heading=d.type==='weekly'?'WEEKLY YACHT INSPECTION REPORT':'MONTHLY YACHT INSPECTION REPORT';
 const logoHtml=logo?`<img src="${logo}" alt="Combined Yachting Inc. logo">`:'<div class="fallback-brand">COMBINED YACHTING INC.</div>';
 const summary=`<div class="report-summary"><div class="box"><small>Yacht / Job</small><strong>${esc(d.boat)}</strong></div><div class="box"><small>Inspection Date</small><strong>${esc(d.date)}</strong></div><div class="box"><small>Inspected By</small><strong>${esc(d.inspector)}</strong></div></div>`;
 const kpis=`<div class="report-kpis"><div><small>Checkpoints</small><strong>${esc(d.total??count)}</strong></div><div><small>Completed</small><strong>${esc(d.completed??'—')}</strong></div><div><small>Needs Attention</small><strong>${esc(d.issues??findings.length)}</strong></div></div>`;
 const problemHtml=findings.map(f=>`<div class="report-issue"><strong>${esc([f.section,f.item,f.side,f.priority?f.priority+' priority':''].filter(Boolean).join(' · '))}</strong><p>${lines(f.notes||'No notes recorded')}</p></div>`).join('');
 const sections=sectionList(d).map(([name,rows])=>`<section class="report-sec"><h2>${esc(name)}</h2>${d.type==='weekly'?weeklyTable(rows,d):monthlyTable(rows,d)}</section>`).join('');
 const photos=photoList(d);
 const photoHtml=photos.length?`<section class="report-sec"><h2>Inspection Photos</h2><div class="photos">${photos.map(p=>`<figure><img src="${p.src}" alt="${esc(p.label)}"><figcaption>${esc(p.label)}</figcaption></figure>`).join('')}</div></section>`:'';
 host.innerHTML=`<div class="report-header">${logoHtml}<h1>${heading}</h1><small class="history-mark">Historical cloud record · read only</small></div>${summary}${kpis}<section class="report-sec"><h2>FINDINGS & RECOMMENDATIONS</h2>${problemHtml||'<p>No unsatisfactory findings recorded.</p>'}</section>${sections}${photoHtml}<div class="report-foot">Combined Yachting Inc. · ${esc(d.boat)} · ${esc(d.type)} inspection · Original inspection date: ${esc(d.date)} · Archived record: ${esc(id)}</div>`;
}
function downloadRecord(){if(!current)return;const blob=new Blob([serializable(current)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='inspection-record-'+id+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function printRecord(){if(current)window.print();}
printButton.addEventListener('click',printRecord);
downloadButton.addEventListener('click',downloadRecord);
onAuthStateChanged(auth,async user=>{
 if(!user){failure('Please sign in from the Yacht Inspection Dashboard, then reopen the report.');return;}
 if(!id||!/^[a-zA-Z0-9_-]{10,120}$/.test(id)){failure('Invalid or missing inspection record ID.');return;}
 try{
  if(!await verifiedUser(user)){failure('This account is not approved to view inspection records.');return;}
  const snap=await getDoc(doc(db,'inspections',id));
  if(!snap.exists()){failure('The inspection record was not found. No data has been changed.');return;}
  const d=snap.data(),type=String(d.type||'').toLowerCase();
  if(!['monthly','weekly'].includes(type)||!Array.isArray(d.checklist)||!d.values||typeof d.values!=='object'){
   failure('This saved record does not have a supported inspection type, original checklist, and answers. The record has not been modified.');return;
  }
  current={...d,type};
  const logo=await loadOriginalLogo(type);
  renderReport(current,logo);
  document.title=`${d.boat||'Yacht'} | ${type} | ${d.date||''}`;
  host.hidden=false;status.hidden=true;downloadButton.disabled=false;printButton.disabled=false;
  if(printOnLoad&&!attemptedPrint){attemptedPrint=true;setTimeout(()=>window.print(),500);}
 }catch(e){failure('Unable to load saved inspection: '+(e.code||e.message));console.error('Historical viewer:',e);}
});
