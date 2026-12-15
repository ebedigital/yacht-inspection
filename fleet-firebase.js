// Combined Yachting Fleet V3 - independent Firebase inspection archive.
// This is a public client config, NOT a service-account credential. Firestore Rules must enforce access.
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import { getFirestore, collection, doc, getDoc, getDocFromServer, getDocs, query, where, limit, addDoc, runTransaction, writeBatch, serverTimestamp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';
const config={apiKey:'AIzaSyDySljoNGxGttYptehzi2F4hm2GkF3r3yo',authDomain:'combined-yachting-inspection.firebaseapp.com',projectId:'combined-yachting-inspection',storageBucket:'combined-yachting-inspection.firebasestorage.app',messagingSenderId:'984961684653',appId:'1:984961684653:web:e08ab45a3c4980a3a9e224'};
const app=getApps().length?getApp():initializeApp(config),auth=getAuth(app),db=getFirestore(app);
let session=null;
const coll='fleetInspections';
// V4 is intentionally limited to explicitly tagged TEST data.

const assertAccess=()=>{if(!session?.user||!['admin','technician'].includes(session.role))throw Error('Not signed in or not approved');return session;};
const assertAdmin=()=>{const s=assertAccess();if(s.role!=='admin')throw Error('Only administrators may edit completed-report notes');return s;};
const now=x=>x?.toDate?.()?.toISOString?.()||null;
const reportRef=id=>doc(db,coll,id),noteRef=id=>doc(db,'fleetReportNotes',id);
const plain=snap=>{const d=snap.data();return {...d,id:snap.id,createdAt:now(d.createdAt),updatedAt:now(d.updatedAt)};};
const overlay=(record,notes)=>{
 if(!notes)return record;
 const answers=structuredClone(record.answers||{});
 for(const [idx, fields] of Object.entries(notes.notesByIndex||{})){
  if(!/^\d+$/.test(idx))continue;
  const row=answers[idx]||{};
  for(const [k,v] of Object.entries(fields||{}))if(k==='notes'||/^issue_|^priority_/.test(k))row[k]=v;
  answers[idx]=row;
 }
 return {...record,answers,overallNotes:notes.overallNotes??record.overallNotes,revisionCount:notes.revisionCount||0,updatedAt:now(notes.updatedAt)||record.updatedAt};
};
const STATUS_EVENT='cy-fleet-auth';
window.CY_FLEET_CLOUD={
 async list(boat){assertAccess();const result=await getDocs(query(collection(db,coll),where('boat','==',boat),limit(100)));const reports=await Promise.all(result.docs.map(async r=>{const n=await getDoc(noteRef(r.id));return overlay(plain(r),n.exists()?n.data():null);}));return reports.sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));},
 async get(id){assertAccess();const snap=await getDocFromServer(reportRef(id));if(!snap.exists())throw Error('Cloud record not found');const n=await getDoc(noteRef(id));return overlay(plain(snap),n.exists()?n.data():null);},
 async create(d){const s=assertAccess();if(!d.boat||!d.inspectionDate||!d.inspector||!Array.isArray(d.checklist)||!d.checklist.length)throw Error('Incomplete inspection metadata');const payload={...d,type:'monthly',schema:'fleet-v3',status:'recorded',testOnly:true,revisionCount:0,createdBy:s.user.uid,createdByEmail:s.user.email||'',createdAt:serverTimestamp(),updatedAt:serverTimestamp()};const ref=await addDoc(collection(db,coll),payload);const verified=await getDocFromServer(ref);if(!verified.exists()||verified.data().createdBy!==s.user.uid||verified.data().testOnly!==true)throw Error('Save returned a reference but could not verify server record '+ref.id);return ref.id;},
 async removeTest(id){
  const s=assertAdmin();
  const base=await getDocFromServer(reportRef(id));
  if(!base.exists())throw Error('Test record no longer exists');
  if(base.data().testOnly!==true)throw Error('Deletion blocked: this is NOT a tagged test record.');
  // Capture revisions first. Firestore rules verify all deletes are admin-only and test-tagged.
  const revisions=await getDocs(query(collection(db,'fleetRevisions'),where('recordId','==',id),limit(400)));
  if(revisions.size===400)throw Error('Too many revisions for safe cleanup. Contact administrator.');
  const batch=writeBatch(db);
  for(const r of revisions.docs)batch.delete(r.ref);
  batch.delete(noteRef(id)); // Delete is permitted even when the overlay does not exist.
  batch.delete(reportRef(id));
  await batch.commit();
  // Verify the server, rather than claiming success from an unverified request.
  const after=await getDocFromServer(reportRef(id));
  if(after.exists())throw Error('Cleanup submitted, but server still contains the record.');
  return {id,deleted:true,revisionCount:revisions.size,deletedBy:s.user.uid};
 },
 async revise(id,expectedRevision,changes){const s=assertAdmin();if(!changes.length)throw Error('No changes');await runTransaction(db,async tx=>{
  const baseSnap=await tx.get(reportRef(id));if(!baseSnap.exists())throw Error('Report not found');
  const noteSnap=await tx.get(noteRef(id)),base=baseSnap.data(),existing=noteSnap.exists()?noteSnap.data():{};
  const currentRev=existing.revisionCount||0;
  if(currentRev!==expectedRevision)throw Error('This report was modified by someone else. Reopen the latest version.');
  const prior=overlay({...base,id,createdAt:null,updatedAt:null},existing);
  const notesByIndex=structuredClone(existing.notesByIndex||{});
  let overall=String(prior.overallNotes||'');const log=[];
  for(const c of changes){
   if(c.field==='overallNotes'){
    if(overall!==String(c.before||''))throw Error('Notes changed on server');
    overall=String(c.after||'');log.push({field:'overallNotes',before:c.before,after:c.after});continue;
   }
   if(!Number.isInteger(c.index)||!(c.field==='notes'||/^issue_|^priority_/.test(c.field)))throw Error('Not a permitted notes field');
   const current=String((prior.answers[c.index]||{})[c.field]||'');
   if(current!==String(c.before||''))throw Error('Notes changed on server');
   const idx=String(c.index);notesByIndex[idx]??={};notesByIndex[idx][c.field]=String(c.after||'');
   log.push({index:c.index,checkpoint:c.checkpoint,name:c.name,field:c.field,before:c.before,after:c.after});
  }
  const next={notesByIndex,overallNotes:overall,revisionCount:currentRev+1,updatedAt:serverTimestamp(),lastEditedBy:s.user.uid,reportId:id};
  tx.set(noteRef(id),next);
  const audit=doc(collection(db,'fleetRevisions'));
  tx.set(audit,{recordId:id,boat:base.boat,revision:currentRev+1,changedBy:s.user.uid,changedByEmail:s.user.email||'',changedAt:serverTimestamp(),changes:log});
 });return this.get(id);}
};
onAuthStateChanged(auth,async user=>{session=null;try{if(user){const p=await getDoc(doc(db,'users',user.uid));const d=p.exists()?p.data():{};if(d.active===true&&['admin','technician'].includes(d.role))session={user,role:d.role};}window.dispatchEvent(new CustomEvent(STATUS_EVENT,{detail:{authorized:!!session,user:session?.user||null,role:session?.role||'none'}}));if(!session){document.querySelector('main')?.setAttribute('hidden','');const message=document.createElement('div');message.id='fleetAuthNotice';message.style.cssText='padding:35px;color:white;background:#101923;text-align:center';message.innerHTML='Authorized Firebase sign-in required. <a href="./fleet-dashboard.html" style="color:#bde3ff">Open Fleet Login</a> first.';if(!document.getElementById('fleetAuthNotice'))document.body.prepend(message);}else{document.querySelector('main')?.removeAttribute('hidden');document.getElementById('fleetAuthNotice')?.remove();}}catch(error){console.error('Fleet auth verification',error);session=null;document.querySelector('main')?.setAttribute('hidden','');window.dispatchEvent(new CustomEvent(STATUS_EVENT,{detail:{authorized:false,role:'none'}}));}},()=>{session=null;document.querySelector('main')?.setAttribute('hidden','');window.dispatchEvent(new CustomEvent(STATUS_EVENT,{detail:{authorized:false,role:'none'}}));});
