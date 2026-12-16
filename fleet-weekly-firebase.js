// Weekly TEST-only archive: new collection, preserves existing Monthly data and rules.
import {initializeApp,getApps,getApp} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import {getFirestore,doc,getDoc,getDocFromServer,addDoc,collection,query,where,limit,getDocs,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';
const config={apiKey:'AIzaSyDySljoNGxGttYptehzi2F4hm2GkF3r3yo',authDomain:'combined-yachting-inspection.firebaseapp.com',projectId:'combined-yachting-inspection',storageBucket:'combined-yachting-inspection.firebasestorage.app',messagingSenderId:'984961684653',appId:'1:984961684653:web:e08ab45a3c4980a3a9e224'};
const app=getApps().length?getApp():initializeApp(config),auth=getAuth(app),db=getFirestore(app);
const COLLECTION='fleetWeeklyInspections';let session=null;
const requireSession=()=>{if(!session)throw Error('Approved Firebase sign-in required');return session;};
const iso=t=>t?.toDate?.()?.toISOString?.()||null;
const docRef=id=>doc(db,COLLECTION,id);
const plain=s=>{const d=s.data();return {...d,id:s.id,createdAt:iso(d.createdAt),updatedAt:iso(d.updatedAt)};};
window.CY_FLEET_WEEKLY_CLOUD={
 async create(input){
  const s=requireSession();
  const allowed=window.CY_FLEET_WEEKLY_TEMPLATES?.[input.boat];
  if(!allowed||!Array.isArray(input.checklist)||input.checklist.length!==allowed.items.length)throw Error('No matching source checklist');
  if(!input.inspectionDate||!input.inspector?.trim())throw Error('Enter inspection date and inspector');
  if(!Number.isInteger(input.completedCount)||input.completedCount!==input.checklist.length)throw Error('Complete all checkpoints before TEST cloud save');
  const payload={...input,type:'weekly',schema:'fleet-weekly-v1',status:'recorded',testOnly:true,source:allowed.source,sourceDate:allowed.sourceDate||'',provisional:!!allowed.provisional,createdBy:s.user.uid,createdByEmail:s.user.email||'',createdAt:serverTimestamp(),updatedAt:serverTimestamp()};
  const ref=await addDoc(collection(db,COLLECTION),payload);
  const check=await getDocFromServer(ref);
  if(!check.exists()||check.data().testOnly!==true||check.data().createdBy!==s.user.uid)throw Error('Cloud save could not be verified. Record reference: '+ref.id);
  return ref.id;
 },
 async list(boat){requireSession();const q=boat?query(collection(db,COLLECTION),where('boat','==',boat),limit(100)):query(collection(db,COLLECTION),limit(200));const snapshots=await getDocs(q);return snapshots.docs.map(plain).sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));},
 async get(id){requireSession();const s=await getDocFromServer(docRef(id));if(!s.exists())throw Error('Weekly report not found');return plain(s);},
 async removeTest(id){const s=requireSession();if(s.role!=='admin')throw Error('Admin access required');const ref=docRef(id),snap=await getDocFromServer(ref);if(!snap.exists())throw Error('Report not found');if(snap.data().testOnly!==true)throw Error('Only TEST reports may be removed');await deleteDoc(ref);if((await getDocFromServer(ref)).exists())throw Error('Deletion could not be verified');return {deleted:true,id};},
 role(){return session?.role||'none';}
};
onAuthStateChanged(auth,async user=>{
 session=null;
 try{
  if(user){const snap=await getDoc(doc(db,'users',user.uid));const d=snap.exists()?snap.data():{};if(d.active===true&&['admin','technician'].includes(d.role))session={user,role:d.role};}
 }catch(e){console.error('Weekly access verification failed',e);}
 window.dispatchEvent(new CustomEvent('cy-fleet-weekly-auth',{detail:{authorized:!!session,role:session?.role||'none',user:session?.user||null}}));
},()=>window.dispatchEvent(new CustomEvent('cy-fleet-weekly-auth',{detail:{authorized:false,role:'none'}})));
