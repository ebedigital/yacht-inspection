// Combined Yachting inspection history dashboard — read-only.
// Safe replacement for existing history.js; existing Firebase and inspection forms unchanged.
import './firebase-cloud.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import {getFirestore,doc,getDoc,collection,query,orderBy,limit,getDocs} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';

const auth=getAuth(), db=getFirestore(), host=document.getElementById('cyHistory');
const section=host?.closest('section');
if(section){
  const description=section.querySelector('p.muted');
  if(description)description.textContent='Open or regenerate a read-only report from the original saved inspection. Download JSON for backup. PDFs are generated on demand; no new cloud record is created.';
  const css=document.createElement('style');
  css.textContent=`.cy-history-record{padding:17px 0;border-bottom:1px solid #34455c;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}.cy-history-info{flex:1 1 250px;min-width:0}.cy-history-info strong{display:block;color:#eef5fb;font-size:16px;overflow-wrap:anywhere}.cy-history-meta{margin:4px 0;color:#b6c7d8;font-size:13px}.cy-cloud-saved{color:#8fe1bf;font-size:12px;font-weight:700}.cy-history-actions{display:flex;gap:8px;flex-wrap:wrap}.cy-history-actions button{white-space:nowrap;padding:10px 12px;font-size:13px}.cy-history-actions .cy-pdf-btn{background:#d83b4a;border-color:#d83b4a}@media(max-width:620px){.cy-history-record{align-items:stretch}.cy-history-info{flex-basis:100%}.cy-history-actions{width:100%;display:grid;grid-template-columns:1fr 1fr}.cy-history-actions button{min-width:0;white-space:normal;min-height:44px}.cy-history-actions button:last-child{grid-column:1/-1}}`;
  document.head.append(css);
}
const safeText=v=>String(v??'');
function download(data,id){
  const blob=new Blob([JSON.stringify({...data,recordId:id},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='inspection-record-'+id+'.json';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function action(label,cls,fn){
  const b=document.createElement('button');b.type='button';b.textContent=label;
  if(cls)b.className=cls;
  b.addEventListener('click',fn);return b;
}
async function approved(user){
  const snapshot=await getDoc(doc(db,'users',user.uid));
  const p=snapshot.exists()?snapshot.data():{};
  return p.active===true && ['admin','technician'].includes(p.role);
}
let generation=0;
async function render(user){
  if(!host)return;
  const current=++generation;
  if(!user){host.textContent='Sign in to view inspection history.';return;}
  host.textContent='Loading inspection records…';
  try{
    if(!await approved(user))throw new Error('Your account is not approved to view reports.');
    const snap=await getDocs(query(collection(db,'inspections'),orderBy('createdAt','desc'),limit(25)));
    if(current!==generation)return;
    if(snap.empty){host.textContent='No completed inspection records saved yet.';return;}
    host.replaceChildren();
    for(const record of snap.docs){
      const d=record.data(),type=String(d.type||'').toLowerCase();
      const row=document.createElement('article');row.className='cy-history-record';
      const info=document.createElement('div');info.className='cy-history-info';
      const title=document.createElement('strong');title.textContent=safeText(d.boat||'Unnamed yacht');
      const meta=document.createElement('div');meta.className='cy-history-meta';
      meta.textContent=`${type==='weekly'?'Weekly':type==='monthly'?'Monthly':'Unknown'} Inspection · ${safeText(d.date||'Date not recorded')} · Inspector: ${safeText(d.inspector||'Not recorded')}`;
      const saved=document.createElement('div');saved.className='cy-cloud-saved';saved.textContent='✓ Saved to Cloud';
      info.append(title,meta,saved);
      const actions=document.createElement('div');actions.className='cy-history-actions';
      const viewerUrl='./report-viewer.html?id='+encodeURIComponent(record.id);
      const canReport=type==='weekly'||type==='monthly';
      const view=action('View Report','',()=>window.open(viewerUrl,'_blank','noopener'));
      const pdf=action('Generate PDF','cy-pdf-btn',()=>window.open(viewerUrl+'&print=1','_blank','noopener'));
      view.disabled=pdf.disabled=!canReport;
      actions.append(view,pdf,action('Download JSON','',()=>download(d,record.id)));
      row.append(info,actions);host.append(row);
    }
  }catch(e){if(current===generation)host.textContent='Unable to load records: '+(e.code||e.message);console.error('Inspection history:',e);}
}
onAuthStateChanged(auth,user=>render(user));
