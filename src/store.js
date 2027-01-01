// Firebase: प्रश्न Firestore मध्ये, लॉगिन Authentication मध्ये.
// users/{ओळख} = {n: नाव, c: इयत्ता, mo: मोबाईल, sc: शाळा, vi: गाव, ok: true परवानगी / false वाट पाहत / 'stop' थांबवलेली, t: वेळ}
// results/{id} = {u: ओळख, p: पेपर, k: विषय, r: बरोबर, m: एकूण, x: सोडलेले, b: विषयवार गुण, t: वेळ}
// papers/{इयत्ता_परीक्षा_पेपर} = {qs:[...]}, meta/index = प्रश्नसंख्या, img/{id} = {d: चित्र}
import {initializeApp} from 'firebase/app';
import {initializeAuth,browserLocalPersistence,inMemoryPersistence,onAuthStateChanged,signInWithEmailAndPassword,signInAnonymously,signOut,connectAuthEmulator} from 'firebase/auth';
import {getFirestore,doc,getDoc,getDocs,collection,query,where,orderBy,limit,startAfter,Timestamp,getCount,writeBatch,serverTimestamp,setDoc,deleteDoc,deleteField,updateDoc,runTransaction,connectFirestoreEmulator} from 'firebase/firestore/lite';
let db,au;
const cnt=(qs,subs)=>Object.fromEntries(subs.map(s=>[s,qs.filter(x=>x.s==s).length]));
const newId=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function change(pid,subs,fn){return runTransaction(db,async tx=>{const r=doc(db,'papers',pid),s=await tx.get(r),qs=fn(s.exists()?s.data().qs:[]);tx.set(r,{qs});tx.set(doc(db,'meta','index'),{v:{[pid]:cnt(qs,subs)}},{merge:true});return qs})}
// शिक्षक कोड शाळेच्या नावासोबत साठवतो ("शाळा [शिक्षक Bhong 25]"), म्हणून firestore.rules बदलावे लागत नाहीत
const split=v=>{const m=/^(.*) \[शिक्षक ([^\[\]]{1,20})\]$/.exec(v.sc||'');return m?{...v,sc:m[1],tc:m[2]}:v},join=({tc,...v})=>tc?{...v,sc:`${v.sc} [शिक्षक ${tc}]`}:v;
const row=d=>{const v=split(d.data());return{...v,id:d.id,t:v.t?.toMillis?.()||0}},rows=async q=>(await getDocs(q)).docs.map(row);
const since=col=>async(after,cb)=>{const c=collection(db,col),out=[];let last;for(;;){const s=await getDocs(query(c,orderBy('t'),...(last?[startAfter(last)]:after?[where('t','>=',Timestamp.fromMillis(after))]:[]),limit(500)));out.push(...s.docs.map(row));cb?.(out.length);if(s.size<500)return out;last=s.docs.at(-1)}};
window.Store={newId,
init(cfg){const a=initializeApp(cfg);db=getFirestore(a);au=initializeAuth(a,{persistence:[browserLocalPersistence,inMemoryPersistence]});
 if(cfg.emulator){connectFirestoreEmulator(db,'127.0.0.1',8080);connectAuthEmulator(au,'http://127.0.0.1:9099',{disableWarnings:true})}},
onUser:cb=>onAuthStateChanged(au,u=>cb(!!u&&!u.isAnonymous)),
login:(e,p)=>signInWithEmailAndPassword(au,e,p),logout:()=>signOut(au),
async index(){const s=await getDoc(doc(db,'meta','index'));return s.exists()?s.data().v||{}:{}},
async paper(pid){const s=await getDoc(doc(db,'papers',pid));return s.exists()?s.data().qs:[]},
async me(){await au.authStateReady();const u=au.currentUser;if(!u)return null;const s=await getDoc(doc(db,'users',u.uid));return s.exists()?split(s.data()):null},
async register(v){await au.authStateReady();const u=au.currentUser||(await signInAnonymously(au)).user;await setDoc(doc(db,'users',u.uid),{...join(v),ok:false,t:serverTimestamp()})},
async addResult(id,v){await au.authStateReady();const u=au.currentUser;if(!u||!u.isAnonymous)throw{code:'nouser'};await setDoc(doc(db,'results',id),{...v,u:u.uid,t:serverTimestamp()})},
// after पासून पुढच्या नोंदणी (जुन्या मालकाच्या मोबाईलवर साठवलेल्या असतात, म्हणून पुन्हा वाचत नाही)
usersSince:(...a)=>since('users')(...a),resultsSince:(...a)=>since('results')(...a),
count:async ok=>(await getCount(query(collection(db,'users'),where('ok','==',ok)))).data().count,
async allowAll(ids,cb){for(let i=0;i<ids.length;i+=400){const b=writeBatch(db),p=ids.slice(i,i+400);p.forEach(u=>b.update(doc(db,'users',u),{ok:true}));await b.commit();cb(p)}},
recent:()=>rows(query(collection(db,'results'),orderBy('t','desc'),limit(60))),
resultsOf:async u=>(await rows(query(collection(db,'results'),where('u','==',u)))).sort((x,y)=>y.t-x.t),
allow:(u,ok)=>updateDoc(doc(db,'users',u),{ok}),
async delUser(u){for(const r of await rows(query(collection(db,'results'),where('u','==',u))))await deleteDoc(doc(db,'results',r.id));await deleteDoc(doc(db,'users',u))},
async image(id){const s=await getDoc(doc(db,'img',id));return s.exists()?s.data().d:''},
async putImage(d,id=newId()){await setDoc(doc(db,'img',id),{d});return id},
delImage:id=>deleteDoc(doc(db,'img',id)),
save:(pid,subs,q,max)=>change(pid,subs,qs=>{const i=qs.findIndex(x=>x.id==q.id);if(i>=0)qs[i]=q;else{if(qs.filter(x=>x.s==q.s).length>=max)throw{code:'full'};qs.push(q)}return qs}),
remove:(pid,subs,id)=>change(pid,subs,qs=>qs.filter(x=>x.id!=id)),
async dropPaper(pid){await updateDoc(doc(db,'meta','index'),{['v.'+pid]:deleteField()});await deleteDoc(doc(db,'papers',pid))},
addTo:(pid,subs,j)=>change(pid,subs,qs=>[...qs,...j.qs.filter(q=>!qs.some(x=>x.id==q.id))]),
async importPaper(pid,subs,j){await Promise.all(Object.entries(j.img).map(([id,d])=>setDoc(doc(db,'img',id),{d})));return change(pid,subs,old=>{if(old.length)throw{code:'exists'};return j.qs})}};
