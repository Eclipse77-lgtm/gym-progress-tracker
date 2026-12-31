'use strict';
// A blank configuration makes this build fully local. No remote modules load in review mode.
const settings=globalThis.GYM_FIREBASE||null;
const configured=Boolean(settings?.projectId&&settings?.apiKey&&settings?.appId&&settings?.authDomain);
const localKey='gymLog.v1.'+(location.protocol==='file:'?'review':location.pathname.replace(/index\.html$/,''));
const localStatus={label:'على الجهاز فقط|On this device',color:''};
let syncState=localStatus,account=null,auth,db,A,F,stopListening,epoch=0,ready=false,unreadable=false,pending=false;
function readLocal(){
 try{const raw=localStorage.getItem(localKey);if(raw)return validateBackup(JSON.parse(raw))}
 catch{unreadable=true}
 return {plan:defaultPlan(),sessions:[]}
}
let data=readLocal();
if(unreadable)syncState={label:'تعذر فتح السجل|Read error',color:'error'};
function setSyncStatus(label,color=''){
 syncState={label,color};header();
 if(page==='data'&&!$('#modal').open)draw()
}
function trouble(err){
 setSyncStatus('لم يتم الحفظ|Save failed','error');
 toast(t('تعذر الحفظ. صدّر نسخة قبل إغلاق الصفحة.|Save failed. Export a backup before closing.'));
}
function saveLocal(){
 try{
 if(unreadable)throw Error('storage');
 localStorage.setItem(localKey,JSON.stringify({...data,version:1}));
 if(syncState.color==='error'){syncState=localStatus;header()}
 }catch(err){trouble(err)}
}
const ref=id=>F.doc(db,'users',account.uid,'records',id);
function save(item){
 if(!account){saveLocal();return}
 if(!ready){trouble();return}
 const token=epoch;pending=true;setSyncStatus('جارٍ الحفظ|Saving…');
 F.setDoc(ref(item.id),item).catch(e=>{if(token===epoch)trouble(e)})
}
function saveBatch(next,items,remove){
 if(!account){data=next;saveLocal();return}
 if(!ready){trouble();return}
 const token=epoch,ops=[...items.map(x=>({id:x.id,value:x})),...remove.map(id=>({id}))];
 data=next;
 if(!ops.length)return;
 pending=true;setSyncStatus('جارٍ الحفظ|Saving…');
 while(ops.length){
 const batch=F.writeBatch(db);
 for(const {id,value} of ops.splice(0,400))value?batch.set(ref(id),value):batch.delete(ref(id));
 batch.commit().catch(e=>{if(token===epoch)trouble(e)})
 }
}
window.addEventListener('storage',ev=>{
 if(!account&&ev.key===localKey){
 data=readLocal();if(active&&!session()){active='';page='history'}
 draw()
 }
});
function viewOnly(b){$('#main').inert=b;$('#nav').inert=b;$('#tools').inert=b}
async function connect(){
 if(!configured)return;
 viewOnly(true);setSyncStatus('جارٍ الاتصال|Connecting…');
 try{
 const cdn='https://www.gstatic.com/firebasejs/12.4.0/';
 const [app,authSDK,storeSDK]=await Promise.all(['app','auth','firestore'].map(x=>import(cdn+'firebase-'+x+'.js')));
 const instance=app.initializeApp(settings);
 A=authSDK;F=storeSDK;auth=A.getAuth(instance);
 db=F.initializeFirestore(instance,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
 A.onAuthStateChanged(auth,user=>{
 const token=++epoch;stopListening?.();account=user;ready=false;pending=false;
 $('#modal').close();page='home';active='';filter={g:'',id:'',from:'',to:''};
 if(!user){data=readLocal();syncState=localStatus;draw();viewOnly(false);return}
 viewOnly(true);data={plan:defaultPlan(),sessions:[]};draw();setSyncStatus('جارٍ التحميل|Loading…');
 stopListening=F.onSnapshot(F.collection(db,'users',user.uid,'records'),{includeMetadataChanges:true},snap=>{
 if(token!==epoch)return;
 const cached=snap.metadata.fromCache;
 if(!ready&&cached&&snap.empty&&navigator.onLine){setSyncStatus('بانتظار الخادم|Waiting for server');return}
 if(!ready&&cached&&snap.empty){setSyncStatus('يلزم اتصال أول مرة|Connect once online','error');viewOnly(false);page='data';draw();$('#nav').inert=true;return}
 pending=snap.metadata.hasPendingWrites;
 const plan=snap.docs.find(x=>x.id==='plan')?.data()||defaultPlan();
 const sessions=snap.docs.filter(x=>x.id!=='plan').map(x=>x.data());
 let next;
 try{next=validateBackup({version:1,plan,sessions})}
 catch{setSyncStatus('تعذر قراءة السجل|Record error','error');viewOnly(false);page='data';draw();return}
 const initial=!ready;
 const same=active&&JSON.stringify(session())===JSON.stringify(next.sessions.find(s=>s.id===active));
 data=next;ready=true;viewOnly(false);
 if(active&&!session()){page='history';active=''}
 const label=pending?(cached?'بانتظار الاتصال|Pending sync':'جارٍ الحفظ|Saving…'):cached?'نسخة محلية|Cached':'تمت المزامنة|Synced';
 setSyncStatus(label,pending||cached?'':'ok');
 if(initial||snap.docChanges().some(c=>!c.doc.metadata.hasPendingWrites)&&!same&&page!=='data'&&!$('#modal').open&&!document.activeElement.matches('input,select'))draw();
 },()=>{if(token!==epoch)return;ready=false;viewOnly(false);page='data';setSyncStatus('المزامنة متوقفة|Sync unavailable','error');draw();$('#nav').inert=true})
 },()=>{viewOnly(false);setSyncStatus('تعذر الاتصال|Connection failed','error')})
 }catch{viewOnly(false);setSyncStatus('تعذر الاتصال|Connection failed','error')}
}
async function logIn(){
 try{if(!auth)throw Error();await A.signInWithPopup(auth,new A.GoogleAuthProvider())}
 catch{toast(t('تعذر الدخول. تحقق من الاتصال واسمح بالنوافذ المنبثقة.|Sign-in failed. Check your connection and allow pop-ups.'))}
}
async function logOut(){
 if(pending){toast(t('انتظر اكتمال المزامنة أولًا|Wait for pending changes to sync first'));return}
 try{await A.signOut(auth)}catch{toast(t('تعذر تسجيل الخروج|Sign-out failed'))}
}