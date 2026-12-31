'use strict';
const groups=['الظهر|Back','الصدر|Chest','الأكتاف|Shoulders','البايسبس|Biceps','الترايسبس|Triceps','الفخذ الأمامي|Quadriceps','الفخذ الخلفي|Hamstrings','الفخذ الخارجي|Outer thighs','الفخذ الداخلي|Inner thighs','السمانة|Calves','الكتف الخلفي|Rear delts'];
const preset=[
['تفتيح الظهر|Pullover',0,'03'],['سحب علوي|Lat Pulldown',0,'03'],['سحب سفلي|Seated Cable Row',0,'03'],
['ضغط صدر مستوي|Flat Chest Press',1,'02'],['ضغط صدر مائل|Incline Chest Press',1,'02'],
['ضغط كتف|Shoulder Press',2,'02'],['رفرفة جانبية|Lateral Raise',2,'02'],['كتف خلفي|Rear Delt Fly',2,'03'],
['تمرين بايسبس|Biceps Curl',3,'03'],['مطرقة|Hammer Curl',3,'03'],['سحب ترايسبس سفلي|Triceps Pushdown',4,'02'],['تمديد ترايسبس علوي|Overhead Triceps Extension',4,'02'],
['تمديد الأرجل|Leg Extension',5,'14'],['دفع الأرجل|Leg Press',5,'14'],['ثني الأرجل|Leg Curl',6,'14'],['إبعاد الأرجل|Hip Abduction',7,'14'],['تقريب الأرجل|Hip Adduction',8,'14'],['سمانة جلوس|Seated Calf Raise',9,'14'],['سمانة وقوف|Standing Calf Raise',9,'14'],['فراشة صدر|Chest Fly',1,'2']
].map(([label,g,days],i)=>({id:'ex'+i,label,g,days}));
const days=['السبت|Sat','الأحد|Sun','الاثنين|Mon','الثلاثاء|Tue','الأربعاء|Wed','الخميس|Thu','الجمعة|Fri'];
const types=['الجزء العلوي|Upper body','الجزء السفلي|Lower body','دفع|Push','سحب|Pull','الأرجل|Legs','راحة|Rest'];
const split=[0,1,5,2,3,4,5];
const today=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const asDate=d=>new Date(d+'T12:00:00');
const dayIndex=d=>(asDate(d).getDay()+1)%7;
function addDays(d,n){const x=asDate(d);x.setDate(x.getDate()+n);return today(x)}
const defaultPlan=()=>({id:'plan',ex:preset.map(x=>({...x})),unit:'KG'});
const byDate=(a,b)=>b.date.localeCompare(a.date)||b.created-a.created||b.id.localeCompare(a.id);
const exercises=(plan,k)=>plan.ex.filter(e=>e.days.includes(String(k))&&!e.hidden).sort((a,b)=>k===3?(a.id==='ex7'?-1:b.id==='ex7'?1:0):0);
const kg=(v,unit)=>unit==='LB'?v*0.45359237:v;
const display=(v,unit)=>v==null?'':+(unit==='LB'?v/0.45359237:v).toFixed(3);
const best=(s,id)=>Math.max(-1,...(s.sets[id]||[]).map(z=>z.w??-1));
const count=s=>Object.values(s.sets).flat().filter(z=>z.w!=null).length;
const delta=(a,b)=>b>0?((a-b)/b*100):null;
const freshSets=()=>Array.from({length:3},()=>({w:null,r:null}));
function numeric(s){return s.trim().replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632).replace(/[۰-۹]/g,x=>x.charCodeAt(0)-1776).replace(/[,٫]/g,'.')}
function newSession(date,k,plan){
 return {id:crypto.randomUUID(),date,k,created:Date.now(),done:false,sets:Object.fromEntries(exercises(plan,k).map(x=>[x.id,freshSets()]))}
}
function validateBackup(data){
 const validId=s=>typeof s==='string'&&/^(?:ex[0-9]{1,3}|[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/.test(s);
 if(data?.version!==1||!Array.isArray(data.sessions)||!Array.isArray(data.plan?.ex)||!['KG','LB'].includes(data.plan.unit))throw Error('format');
 const ids=new Set(),sessions=new Set();
 const ex=data.plan.ex.map(({id,label,g,days,hidden=false})=>{
 if(!validId(id)||ids.has(id)||typeof label!=='string'||!label.trim()||label.length>160||!Number.isInteger(g)||!groups[g]||typeof days!=='string'||!/^[0-4]{1,5}$/.test(days)||typeof hidden!=='boolean')throw Error('exercise');
 ids.add(id);return {id,label,g,days,hidden}
 });
 const list=data.sessions.map(({id,date,k,created,done,sets})=>{
 if(!validId(id)||id.startsWith('ex')||sessions.has(id)||!Number.isSafeInteger(created)||typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||today(asDate(date))!==date||!Number.isInteger(k)||k<0||k>4||typeof done!=='boolean'||!sets||Array.isArray(sets)||!Object.keys(sets).length)throw Error('session');
 sessions.add(id);
 const result={id,date,k,created,done,sets:{}};
 for(const [eid,rows] of Object.entries(sets)){
 if(!ids.has(eid)||!Array.isArray(rows)||rows.length!==3)throw Error('row');
 result.sets[eid]=rows.map(({w,r})=>{
 if(!(w===null||Number.isFinite(w)&&w>=0&&w<=100000)||!(r===null||Number.isInteger(r)&&r>0&&r<=9999))throw Error('value');
 return {w,r}
 })
 }
 if(done&&!count(result))throw Error('empty');
 return result
 });
 return {plan:{id:'plan',unit:data.plan.unit,ex},sessions:list}
}
function csv(data){
 const quote=x=>'"'+String(x??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
 const rows=[['Date','Workout','Exercise','التمرين','Muscle','Set','Weight (kg)','Weight (lb)','Reps','Status','Session ID']];
 for(const s of data.sessions.slice().sort(byDate))for(const [id,sets] of Object.entries(s.sets)){
 const e=data.plan.ex.find(e=>e.id===id);
 sets.forEach(({w,r},i)=>{if(w!=null||r!=null)rows.push([s.date,types[s.k].split('|')[1],e.label.split('|').at(-1),e.label.split('|')[0],groups[e.g].split('|')[1],i+1,display(w,'KG'),display(w,'LB'),r,s.done?'Finished':'Draft',s.id])})
 }
 return '\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n')
}