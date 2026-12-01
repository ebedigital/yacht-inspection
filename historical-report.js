// Combined Yachting Historical Report Viewer with admin-only note revisions.
// Original inspection data in `values` and `checklist` is immutable from this UI.
import './firebase-cloud.js';
import {getAuth, onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import {getFirestore, doc, getDoc, runTransaction} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';

const auth=getAuth(), db=getFirestore();
const $=id=>document.getElementById(id);
const host=$('reportBody'), status=$('viewerStatus'), printButton=$('printReport');
const downloadButton=$('downloadJson'), editButton=$('editNotesButton');
const dialog=$('editNotesDialog'), editor=$('noteEditor'), saveButton=$('saveNotesButton'), cancelButton=$('cancelNotesButton');
const editStatus=$('editNotesStatus');
const params=new URLSearchParams(location.search), id=params.get('id'), printOnLoad=params.get('print')==='1';
let original=null, logo=null, role='none', attemptedPrint=false, loading=false, editing=false;
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const lines=v=>esc(v).replace(/\n/g,'<br>');
const safeObject=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const isIssue=e=>String(e?.status||'').toLowerCase()==='not satisfactory';
const isPlainString=v=>typeof v==='string';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const recordRef=()=>doc(db,'inspections',id);
const noteKey=(id,side,field)=>`${id}_${side}_${field}`;
const validTypes=['monthly','weekly'];
const monthsides=it=>['dual','reading'].includes(it.mode)?['port','stbd']:it.mode==='portOnly'?['port']:['main'];
function entry(d,it,side){const k=d.type==='weekly'?String(it.id):String(it.id)+'_'+side;return safeObject(safeObject(d.values)[k]);}
function note(d,it,side,field){
 const k=noteKey(it.id,side,field);
 const o=safeObject(d.noteRevisions);
 if(own(o,k)&&isPlainString(o[k]))return o[k]; // Empty string is an intentional deletion
 return isPlainString(entry(d,it,side)[field])?entry(d,it,side)[field]:'';
}
function originalNote(d,it,side,field){const v=entry(d,it,side)[field];return isPlainString(v)?v:'';}
function allNoteFields(d,includeEmpty=false){
 const found=[];
 for(const it of d.checklist){
  const sides=d.type==='weekly'?['main']:monthsides(it);
  for(const side of sides){const s=originalNote(d,it,side,'notes'),v=note(d,it,side,'notes');if(includeEmpty||s||v)found.push({key:noteKey(it.id,side,'notes'),item:it,side,field:'notes',original:s,current:v});}
  const obSide=d.type==='weekly'?'main':'note';
  const s=originalNote(d,it,obSide,d.type==='weekly'?'observation':'notes');
  const v=note(d,it,obSide,d.type==='weekly'?'observation':'notes');
  if(includeEmpty||s||v)found.push({key:noteKey(it.id,obSide,d.type==='weekly'?'observation':'notes'),item:it,side:obSide,field:d.type==='weekly'?'observation':'notes',original:s,current:v});
 }
 return found;
}
function formatCell(v,mode){const s=String(v??'');if(!s)return 'Not checked';return esc(s)+(['hours','reading'].includes(mode)?' hrs':'');}
function weeklyTable(rows,d){return `<table><thead><tr><th style="width:7%">#</th><th style="width:42%">Checkpoint</th><th style="width:20%">Result / Reading</th><th>Notes / Recommendations</th></tr></thead><tbody>${rows.map(it=>{
 const e=entry(d,it,'main');const reading=it.mode==='dualpercent'?`Port: ${esc(e.port||'—')}% / Stbd: ${esc(e.stbd||'—')}%`:it.mode==='dualhours'?`Port: ${esc(e.port||'—')} hrs / Stbd: ${esc(e.stbd||'—')} hrs`:it.mode==='genhours'?`${esc(e.reading||'—')} hrs`:'';
 const result=esc(e.status||'Not checked')+(reading?`<div class="report-note">${reading}</div>`:'');
 const remark=[isIssue(e)?note(d,it,'main','notes'):'',note(d,it,'main','observation')].filter(Boolean).join(' | ');
 return `<tr><td>${esc(it.id)}</td><td>${esc(it.name)}</td><td>${result}</td><td>${lines(remark)}</td></tr>`;
 }).join('')}</tbody></table>`;}
function monthlyTable(rows,d){return `<table><thead><tr><th style="width:6%">#</th><th style="width:38%">Inspection Item</th><th style="width:17%">Port / Result</th><th style="width:17%">Starboard</th><th>Notes / Recommendations</th></tr></thead><tbody>${rows.map(it=>{
 const sides=monthsides(it),dual=['dual','reading'].includes(it.mode),firstSide=dual||it.mode==='portOnly'?'port':'main';
 const notes=sides.map(side=>{const e=entry(d,it,side);return isIssue(e)?`${side==='main'?'':side.toUpperCase()+': '}${note(d,it,side,'notes')}`:''}).filter(Boolean).join(' | ');
 const text=[notes,note(d,it,'note','notes')].filter(Boolean).join(' | ');
 return `<tr><td>${esc(it.id)}</td><td>${esc(it.name)}</td><td>${formatCell(entry(d,it,firstSide).status,it.mode)}</td><td>${dual?formatCell(entry(d,it,'stbd').status,it.mode):'—'}</td><td>${lines(text)}</td></tr>`;
 }).join('')}</tbody></table>`;}
function sections(d){const m=new Map();for(const it of d.checklist){const s=String(it.section||'General');if(!m.has(s))m.set(s,[]);m.get(s).push(it);}return [...m.entries()];}
function findings(d){const out=[];for(const it of d.checklist){const sides=d.type==='weekly'?['main']:monthsides(it);for(const side of sides){const e=entry(d,it,side);if(isIssue(e))out.push({section:it.section,item:it.name,side:d.type==='weekly'?'':side==='main'?'General':side==='port'?'Port':'Starboard',priority:e.priority,notes:note(d,it,side,'notes')});}}return out;}
function photoList(d){const c=[];if(Array.isArray(d.photos))c.push(...d.photos);if(Array.isArray(d.images))c.push(...d.images);for(const it of d.checklist){const v=safeObject(d.values)[String(it.id)];if(v&&Array.isArray(v.photos))c.push(...v.photos.map(p=>({src:typeof p==='string'?p:p?.dataUrl||p?.src,label:it.name})));}return c.map(p=>({src:typeof p==='string'?p:p?.dataUrl||p?.src||p?.url,label:p?.caption||p?.label||'Inspection photo'})).filter(p=>typeof p.src==='string'&&/^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(p.src)&&p.src.length<4000000);}
async function loadLogo(type){try{const res=await fetch('./'+(type==='weekly'?'weekly.html':'monthly.html'),{cache:'force-cache'});if(!res.ok)return null;const html=await res.text();const m=html.match(/<img[^>]+(?:class="(?:official-logo|logo)"|class='(?:official-logo|logo)')[^>]+src="(data:image\/jpeg;base64,[a-zA-Z0-9+/=]+)"/i)||html.match(/src="(data:image\/jpeg;base64,[a-zA-Z0-9+/=]+)"/i);return m?.[1]||null;}catch{return null;}}
function render(d){
 const title=d.type==='weekly'?'WEEKLY YACHT INSPECTION REPORT':'MONTHLY YACHT INSPECTION REPORT';
 const tagline=d.type==='weekly'?'Comprehensive weekly condition check, findings, and service recommendations.':'Comprehensive monthly condition check, findings, and service recommendations.';
 const f=findings(d),photo=photoList(d),n=Array.isArray(d.checklist)?d.checklist.length:0;
 const revised=Object.keys(safeObject(d.noteRevisions)).length>0;
 const problemHtml=f.map(x=>`<div class="report-issue"><strong>${esc([x.section,x.item,x.side,x.priority?x.priority+' priority':''].filter(Boolean).join(' · '))}</strong>${x.notes?`<p>${lines(x.notes)}</p>`:''}</div>`).join('');
 host.innerHTML=`<div class="report-header">${logo?`<img src="${logo}" alt="Combined Yachting Inc. logo">`:'<div class="fallback-brand">COMBINED YACHTING INC.</div>'}<h1>${title}</h1><div class="report-tagline">${esc(tagline)}</div><small class="history-mark">Historical cloud record · ${revised?'Notes revised':'Original report'}</small></div>
 <div class="report-summary"><div class="box"><small>Yacht / Job</small><strong>${esc(d.boat)}</strong></div><div class="box"><small>Inspection Date</small><strong>${esc(d.date)}</strong></div><div class="box"><small>Inspected By</small><strong>${esc(d.inspector)}</strong></div></div>
 <div class="report-kpis"><div><small>Checkpoints</small><strong>${esc(d.total??n)}</strong></div><div><small>Completed</small><strong>${esc(d.completed??'—')}</strong></div><div><small>Needs Attention</small><strong>${esc(d.issues??f.length)}</strong></div></div>
 <section class="report-sec"><h2>FINDINGS & RECOMMENDATIONS</h2>${problemHtml||'<p>No unsatisfactory findings recorded.</p>'}</section>
 ${sections(d).map(([name,rows])=>`<section class="report-sec"><h2>${esc(name)}</h2>${d.type==='weekly'?weeklyTable(rows,d):monthlyTable(rows,d)}</section>`).join('')}
 ${photo.length?`<section class="report-sec"><h2>Inspection Photos</h2><div class="photos">${photo.map(p=>`<figure><img src="${p.src}" alt="${esc(p.label)}"><figcaption>${esc(p.label)}</figcaption></figure>`).join('')}</div></section>`:''}
 <div class="report-foot">Combined Yachting Inc. · ${esc(d.boat)} · ${esc(d.type)} inspection · Original inspection date: ${esc(d.date)} · Archived record: ${esc(id)}</div>`;
 host.hidden=false;
}
function fail(message){status.hidden=false;status.textContent=message;status.className='error';host.hidden=true;printButton.disabled=true;downloadButton.disabled=true;editButton.hidden=true;}
function serializable(d){return JSON.stringify({...d,recordId:id},(k,v)=>v?.toDate?.() instanceof Date?v.toDate().toISOString():v,2);}
function download(){if(!original)return;const blob=new Blob([serializable(original)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='inspection-record-'+id+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function noteLabel(field){const suffix=field.side==='main'?'':field.side==='port'?' · Port':field.side==='stbd'?' · Starboard':field.side==='note'?' · General note':'';return `${field.item.section||'General'} · ${field.item.name}${suffix}${field.field==='observation'?' · Observation':''}`;}
function showEditor(){
 if(role!=='admin'||!original||editing)return;
 const fields=allNoteFields(original);
 editor.replaceChildren();
 if(!fields.length){const p=document.createElement('p');p.textContent='No original or revised notes exist in this report.';editor.append(p);}
 for(const f of fields){const wrap=document.createElement('div');wrap.className='note-field';const label=document.createElement('label');label.textContent=noteLabel(f);const area=document.createElement('textarea');area.rows=3;area.maxLength=6000;area.value=f.current;area.dataset.noteKey=f.key;area.setAttribute('aria-label',noteLabel(f));const sub=document.createElement('small');sub.textContent=f.original!==f.current?'Previously revised · original preserved':'Only the note text may be changed';wrap.append(label,area,sub);editor.append(wrap);}
 editStatus.textContent='Edits are saved as revisions. The original technician notes and inspection results are retained.';
 dialog.hidden=false;
 dialog.querySelector('textarea')?.focus();
}
function closeEditor(){if(editing)return;dialog.hidden=true;}
async function saveNotes(){
 if(role!=='admin'||!original||editing)return;
 const inputs=[...editor.querySelectorAll('textarea[data-note-key]')];const proposed=new Map(inputs.map(t=>[t.dataset.noteKey,t.value]));
 const allowed=new Map(allNoteFields(original).map(f=>[f.key,f]));
 const changed=[...proposed.entries()].filter(([k,v])=>allowed.has(k)&&v!==allowed.get(k).current);
 if(!changed.length){editStatus.textContent='No changes to save.';return;}
 if(!confirm(`Save changes to ${changed.length} note field(s)? The original technician notes will be preserved.`))return;
 editing=true;saveButton.disabled=true;editStatus.textContent='Saving note revisions…';
 try{
  const user=auth.currentUser;
  if(!user)throw Error('You are signed out.');
  // Transaction ensures that concurrent edits cannot silently overwrite another admin's changes.
  const updated=await runTransaction(db,async tx=>{
   const userDoc=await tx.get(doc(db,'users',user.uid));
   if(!userDoc.exists()||userDoc.data().active!==true||userDoc.data().role!=='admin')throw Error('Admin permission required.');
   const reportDoc=await tx.get(recordRef());if(!reportDoc.exists())throw Error('Inspection record no longer exists.');
   const d=reportDoc.data();if(!validTypes.includes(d.type)||!Array.isArray(d.checklist))throw Error('Unsupported inspection record.');
   const currentFields=new Map(allNoteFields(d).map(f=>[f.key,f]));
   for(const [k] of changed){if(!currentFields.has(k))throw Error('Saved notes changed; reload the report and try again.');if(currentFields.get(k).current!==allowed.get(k).current)throw Error('Someone else changed these notes. Reload before editing.');}
   const next={...safeObject(d.noteRevisions)};const edits=[];
   for(const [k,v] of changed){
    const f=currentFields.get(k);if(v.length>6000)throw Error('Note is too long.');
    // Normalize restoring the original note to remove an unnecessary override.
    if(v===f.original)delete next[k];else next[k]=v;
    edits.push({key:k,before:f.current,after:v});
   }
   const audit=safeObject(d.noteEditHistory);const history=Array.isArray(d.noteEditHistory)?d.noteEditHistory:[];
   if(history.length>=150)throw Error('Note revision history limit reached; contact the app administrator.');
   const log={editedAt:new Date().toISOString(),editedBy:user.uid,editedByEmail:user.email||'',edits};
   tx.update(recordRef(),{noteRevisions:next,noteEditHistory:[...history,log]});
   return {...d,noteRevisions:next,noteEditHistory:[...history,log]};
  });
  original={...updated,type:updated.type.toLowerCase()};render(original);dialog.hidden=true;
  status.hidden=false;status.textContent='Notes saved to cloud. Original inspection answers remain unchanged.';status.className='save-ok';
 }catch(e){editStatus.textContent='Save failed: '+(e.code||e.message);console.error('Note revision failed',e);}
 finally{editing=false;saveButton.disabled=false;}
}
printButton.addEventListener('click',()=>{if(original)window.print();});
downloadButton.addEventListener('click',download);
editButton.addEventListener('click',showEditor);
saveButton.addEventListener('click',saveNotes);
cancelButton.addEventListener('click',closeEditor);
dialog.addEventListener('click',e=>{if(e.target===dialog)closeEditor();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.hidden)closeEditor();});
onAuthStateChanged(auth,async user=>{
 editButton.hidden=true;role='none';
 if(!user){fail('Please sign in from the Yacht Inspection Dashboard, then reopen the report.');return;}
 if(!id||!/^[a-zA-Z0-9_-]{10,120}$/.test(id)){fail('Invalid inspection record ID.');return;}
 if(loading)return;loading=true;
 try{
  const profile=await getDoc(doc(db,'users',user.uid));const p=profile.exists()?profile.data():{};
  if(p.active!==true||!['admin','technician'].includes(p.role)){fail('Account not approved to view inspection records.');return;}
  role=p.role;
  const snap=await getDoc(recordRef());if(!snap.exists()){fail('Inspection record not found. No data has been changed.');return;}
  const d=snap.data(),type=String(d.type||'').toLowerCase();
  if(!validTypes.includes(type)||!Array.isArray(d.checklist)||!d.values||typeof d.values!=='object')throw Error('Unsupported saved inspection data.');
  original={...d,type};logo=await loadLogo(type);render(original);
  document.title=`${d.boat||'Yacht'} | ${type} | ${d.date||''}`;
  status.hidden=true;printButton.disabled=false;downloadButton.disabled=false;editButton.hidden=role!=='admin';
  if(printOnLoad&&!attemptedPrint){attemptedPrint=true;setTimeout(()=>window.print(),500);}
 }catch(e){fail('Unable to load saved inspection: '+(e.code||e.message));console.error('Historical viewer',e);}
 finally{loading=false;}
});
