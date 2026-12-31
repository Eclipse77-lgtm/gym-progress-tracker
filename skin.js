'use strict';
// GymLog view layer, loaded last. It only replaces page templates.
// Data, validation, storage, sign-in, sync and all button handling stay in model.js, storage.js and app.js.
function weekInfo(){
 const all=finished(),start=addDays(selected,-dayIndex(selected)),k=split[dayIndex(selected)],now=today();
 const week=Array.from({length:7},(_,i)=>{
 const date=addDays(start,i),type=split[i],same=all.filter(s=>s.date===date),planned=type!==5&&same.find(s=>s.k===type);
 return {date,type,day:days[i],rest:type===5,planned:!!planned,session:planned||same[0],selected:date===selected,today:date===now}});
 return {all,week,k,rest:k===5,done:week.filter(d=>d.planned).length,prev:all[0],draft:data.sessions.find(s=>!s.done&&s.date===selected&&s.k===k),logged:all.find(s=>s.date===selected&&s.k===k),future:selected>now,past:selected<now};
}
const comma=()=>en?', ':'، ';
const shortType=k=>t(['علوي|Upper','سفلي|Lower','دفع|Push','سحب|Pull','أرجل|Legs','راحة|Rest'][k]);
const topOf=s=>Math.max(...Object.keys(s.sets).map(id=>best(s,id)));
const lastTime=(all,id,before)=>all.find(s=>s.date<before&&best(s,id)>=0);
const dayButton=(d,cls,inner)=>act('day:'+d.date,inner,cls+(d.selected?' selected':'')+(d.rest?' rest':'')+(d.session?' finished':''),'','aria-pressed="'+d.selected+'"'+(d.today?' aria-current="date"':''));
const dayInfo=w=>w.rest?t('استشفاء واستعداد للحصة القادمة|Recover for your next session'):w.logged?t('سجّلت|You logged')+' '+setCount(count(w.logged)):exercises(data.plan,w.k).length+' '+t('تمارين، 3 مجموعات لكل تمرين|exercises, 3 sets each');
const dayName=d=>stamp(d,{weekday:'long',day:'numeric',month:'long'});
// One clear next step for the chosen day. A finished day opens what was logged; logging again stays one tap away.
function dayActions(w){
 if(w.rest||w.future)return act('train',t('عرض التمارين|View workouts'),'start quiet');
 if(w.draft)return act('open:'+w.draft.id,t('متابعة التمرين|Resume workout'),'primary start');
 if(w.logged)return act('open:'+w.logged.id,t('عرض الحصة|View workout'),'start quiet')+act('start:'+w.k,t('تسجيل حصة أخرى|Log another'),'link');
 return act('start:'+w.k,w.past?t('تسجيل الحصة|Log workout'):t('ابدأ التمرين|Start workout'),'primary start');
}
const planList=w=>w.rest?'':'<ul class="plan">'+exercises(data.plan,w.k).map(e=>{const p=lastTime(w.all,e.id,selected);return '<li><span>'+nameOf(e.id)+'</span>'+(p?'<b>'+weight(best(p,e.id))+'</b>':'<span class="muted">'+t('جديد|New')+'</span>')+'</li>'}).join('')+'</ul>';
const dayLinks=()=>div('between daylinks',selected===today()?'<span></span>':act('day:'+today(),t('العودة لليوم|Back to today'),'link'),act('dayhistory',t('سجل اليوم المحدد|View day history'),'link'));
const signInHint=()=>configured&&!account?act('data',t('سجّل الدخول لمزامنة التمارين|Sign in to sync your workouts'),'wide signin','lock'):'';
function personalRecords(all){
 const list=[];
 for(const e of data.plan.ex){const rows=all.filter(s=>best(s,e.id)>=0);if(!rows.length)continue;
 const w=Math.max(...rows.map(s=>best(s,e.id)));list.push({id:e.id,w,s:rows.filter(s=>best(s,e.id)===w).at(-1)})}
 return list.sort((a,b)=>byDate(a.s,b.s)).slice(0,3);
}
const recordCard=w=>card('<h2>'+t('أحدث الأرقام الشخصية|Recent records')+'</h2>'+(personalRecords(w.all).map(r=>act('trend:'+r.id,'<span>'+nameOf(r.id)+'<small class="line">'+stamp(r.s.date)+'</small></span><b class="mark">'+weight(r.w)+'</b>','list')).join('')||empty(t('لا توجد أرقام بعد|No records yet'),t('أنهِ أول تمرين ليظهر أفضل وزن لكل تمرين هنا.|Finish your first workout to see your best weight for each exercise.'))));
const recentCard=w=>card(div('between','<h2>'+t('آخر حصة|Last workout')+'</h2>'+act('history',t('السجل|History'),'link'))+(w.prev?sessionLine(w.prev):empty(t('لا توجد حصص بعد|No workouts yet'),t('أنهِ أول تمرين ليظهر ملخصه هنا.|Finish your first workout to see it here.'))));
sessionLine=s=>act('open:'+s.id,'<span>'+t(types[s.k])+'<small class="line">'+stamp(s.date)+'</small></span><span class="end"><b class="mark">'+(count(s)?weight(topOf(s)):'')+'</b><small class="line">'+(s.done?setCount(count(s)):t('مسودة|Draft'))+'</small></span>','list session'+(s.done?'':' draft'));
train=()=>{
 const drafts=data.sessions.filter(s=>!s.done).sort(byDate);
 return pageHead(t('التمارين|Workouts'),act('edit',t('تعديل الخطة|Edit plan'),'','edit'))+div('stack',(drafts.length?card('<h2>'+t('متابعة الحصص|Resume a workout')+'</h2>'+drafts.map(sessionLine).join('')):'')+card(field(t('تاريخ الحصة|Session date'),'<input type="date" id="newDate" max="'+today()+'" value="'+(selected>today()?today():selected)+'">')+types.slice(0,5).map((v,i)=>act('new:'+i,typeMark(i)+'<span>'+t(v)+'<small class="line">'+t(days[split.indexOf(i)])+comma()+exercises(data.plan,i).length+' '+t('تمارين|exercises')+'</small></span>'+icon('add'),'list pick')).join('')))
};
{const base=library;library=()=>base().replaceAll(' · ',comma())}
{const base=myData;myData=()=>base().replace(/ · (CSV|JSON)/g,' ($1)').replace(/<div class="between">([^<]*\D)(\d+)<\/div>/g,'<div class="between"><span>$1</span><b>$2</b></div>')}
// Workout page pieces
const muscleOf=e=>e.id==='ex7'&&e.g===2?10:e.g;
function logGroups(s){
 const ordered=exercises(data.plan,s.k),list=[...ordered,...data.plan.ex.filter(e=>!ordered.includes(e))].filter(e=>Object.hasOwn(s.sets,e.id)),prior=finished().filter(x=>byDate(x,s)>0);
 const group=e=>s.k===3&&e.id==='ex7'&&e.g===2?10:e.g;
 return [...new Set(list.map(group))].map(g=>({g,list:list.filter(e=>group(e)===g).map(e=>({e,sets:s.sets[e.id],prev:prior.find(x=>best(x,e.id)>=0)}))}));
}
const setInput=(e,z,i,key)=>'<input class="'+(key==='r'?'rep':'weight')+'" data-ex="'+e.id+'" data-i="'+i+'" data-key="'+key+'" autocomplete="off" inputmode="'+(key==='r'?'numeric':'decimal')+'" aria-label="'+nameOf(e.id)+' '+(i+1)+' '+(key==='r'?t('تكرارات|Reps'):units())+'" placeholder="'+(key==='r'?t('تكرار|Reps'):units())+'" value="'+(key==='r'?z.r??'':display(z.w,units()))+'">';
const lastDate=prev=>small(prev?t('آخر مرة|Last time')+comma()+stamp(prev.date,{day:'numeric',month:'short'}):t('أول مرة|First time'));
const lastWeight=(prev,id,i)=>{const w=prev?.sets[id][i].w;return w==null?'':'<bdi>'+display(w,units())+'</bdi>'};
const logTop=s=>div('logtop',field(t('تاريخ التمرين|Workout date'),'<input type="date" id="sessionDate" max="'+today()+'" value="'+s.date+'">'),act('reps',showReps?t('إخفاء التكرارات|Hide reps'):t('إضافة التكرارات|Add reps'),'chip','','aria-pressed="'+showReps+'"'));
const logFoot=s=>div('row sticky',act('leave',t('حفظ وخروج|Save & exit')),act('finish',s.done?t('تم|Done'):t('إنهاء التمرين|Finish workout'),'primary'));
const removeButton=()=>act('remove',t('حذف الحصة|Delete workout'),'ghost red');
// Progress: the chosen point is marked, and its weight is shown large with the date beside it.
const pointText=()=>{const p=$('#point');if(p){const [d,w]=p.innerHTML.split(' · ');if(w)p.innerHTML='<b>'+w+'</b> <span>'+d+'</span>'}};
document.addEventListener('click',ev=>{const p=ev.target.closest('.point');if(p)markPoint(p)});
document.addEventListener('keydown',ev=>{if(ev.target.matches('.point')&&['Enter',' '].includes(ev.key))markPoint(ev.target)});
function markPoint(p){document.querySelectorAll('.point.on').forEach(x=>x.classList.remove('on'));p?.classList.add('on');pointText()}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
{const base=draw;draw=()=>{
 const main=$('#main'),was=document.activeElement?.closest('#main [data-act],#tools [data-act],#nav [data-act]')?.dataset.act,before=beforeDraw();
 base();document.body.dataset.page=page;
 if(was)[...document.querySelectorAll('[data-act]')].find(x=>x.dataset.act===was)?.focus({preventScroll:true});
 if(page==='progress')markPoint([...document.querySelectorAll('.point')].at(-1));
 afterDraw(before)}}

// Stack with muscles: the week is a weight stack, and each plate shows the muscles it works.
// Red means what you are working on: the pin, the start button and the lit muscles.
const BODY={
 rest:'M0 35h7l1 9 13 6L0 53ZM30 107c4 2 8 1 10-3 5 12 6 25 4 38h-7c-1-12-5-23-7-35ZM37 145h8c2 6 1 12-2 16h-4c-3-4-3-10-2-16Z',
 front:'M1 83c7 3 14 2 18-1l-1 35C13 127 7 132 1 134ZM21 81l5-5c0 16-2 28-1 41l-5 2ZM13 197h14l-1 8H14ZM14 208c4 2 9 2 12 0 4 13 2 28-2 41h-7c-3-13-4-27-3-41ZM16 252h9l4 9H16Z',
 back:'M1 93c4 8 8 14 13 18l3 8-16 3ZM1 125l17-3c4 4 7 9 9 15 2 8 0 11-4 13-7 3-17 2-22-3ZM16 238h9l-1 14h-7ZM15 254h10l3 7H15Z',
 m:{
 0:'M8 37l1 8 11 6C13 59 6 73 0 83V37ZM21 57c3 6 6 11 6 17 0 16-5 29-13 37-6-4-11-14-13-24 6-10 13-23 20-30Z',
 1:'M1 55l20-1c3 7 5 13 5 18-6 10-17 10-25 6Z',
 2:'M22 50c11 0 17 8 16 21-5 0-10-5-14-12Z',10:'M22 50c11 0 17 8 16 21-5 0-10-5-14-12Z',
 3:'M28 70c3 4 7 5 10 4 3 11 2 22-2 30-5 0-8-6-8-13Z',4:'M28 70c3 4 7 5 10 4 3 11 2 22-2 30-5 0-8-6-8-13Z',
 5:'M19 126c7 15 12 32 10 51-1 12-5 17-10 17-6 0-8-22-8-38 1-12 4-21 8-30Z',
 6:'M2 152c8 4 18 4 26 0 3 14 1 29-3 41H14C8 181 4 167 2 152Z',
 7:'M26 120c6 11 8 25 7 39-4-5-7-19-11-34Z',
 8:'M1 137c6-3 11-6 15-10-5 11-7 22-7 37C5 158 1 149 1 137Z',
 9:'M13 201c5-2 10-2 15 0 4 12 2 24-3 33-4 2-8 1-11-3-4-10-3-20-1-30Z'},
 on:{front:[1,2,3,5,7,8],back:[0,10,4,6,7,9]}
};
const half=d=>'<path d="'+d+'"/><path transform="scale(-1 1)" d="'+d+'"/>';
// level: muscle number -> how much of its work is done, 0 to 1. A muscle that is not listed stays unlit.
function body(view,level,tap){
 return '<svg class="body" viewBox="-47 2 94 262" aria-hidden="true"><g class="base"><ellipse cy="18" rx="11" ry="14"/>'+half(BODY.rest)+half(BODY[view])+'</g>'+BODY.on[view].map(g=>'<g class="m'+(g in level?' lit':'')+'" data-g="'+g+'"'+(tap?' data-tap="'+g+'"':'')+'><g class="idle">'+half(BODY.m[g])+'</g><g class="work" style="opacity:'+(g in level?.3+.7*level[g]:0)+'">'+half(BODY.m[g])+'</g></g>').join('')+'</svg>';
}
const bothViews=(level,tap)=>div('bodies',body('front',level,tap),body('back',level,tap));
const planned=(k,v=1)=>k===5?{}:Object.fromEntries(exercises(data.plan,k).map(e=>[muscleOf(e),v]));
function worked(s){
 const all={};for(const [id,sets] of Object.entries(s.sets)){const e=data.plan.ex.find(x=>x.id===id),g=muscleOf(e),a=all[g]??=[0,0];a[0]+=sets.filter(z=>z.w!=null).length;a[1]+=sets.length}
 return Object.fromEntries(Object.entries(all).map(([g,[n,of]])=>[g,n/of]));
}
// A close-up of one muscle for its heading, like the sticker on the machine itself.
const sticker=(g,v)=>'<span class="sticker">'+body([0,10,4,6].includes(g)?'back':g===9?'back':'front',{[g]:v}).replace('-47 2 94 262','-47 '+(g===9?168:g>4&&g<9?116:32)+' 94 94')+'</span>';
const viewOf=k=>k===3||k===4?'back':'front';
// The half of the body a day trains, small enough for a plate.
const typeCrop=k=>'<span class="crop">'+body(viewOf(k),planned(k)).replace('-47 2 94 262','-47 '+(k===1||k===4?118:32)+' 94 94')+'</span>';
const typeMark=typeCrop;
const beforeDraw=()=>page==='home'?$('.open .pin')?.getBoundingClientRect().top+scrollY:null;
function afterDraw(from){
 if(page==='session')return pinTo(nextSet());
 const pin=page==='home'&&$('.open .pin');if(!pin||!(from>=0)||calm())return;
 const move=from-pin.getBoundingClientRect().top-scrollY;if(Math.abs(move)<2)return;
 const out=(en?1:-1)*26;
 pin.animate([{transform:`translate(0,${move}px)`},{transform:`translate(${out}px,${move}px)`,offset:.25,easing:'cubic-bezier(.5,0,.2,1)'},{transform:`translate(${out}px,0)`,offset:.75,easing:'ease-in'},{transform:'none'}],{duration:420});
}
home=()=>{
 const w=weekInfo();
 const plates=w.week.map(d=>{
 const face='<b>'+Number(d.date.slice(-2))+'</b><span class="dname">'+t(d.day)+(d.today?comma()+t('اليوم|today'):'')+'</span>'+(d.selected||d.rest?'<span></span>':typeCrop(d.type))+'<span class="dtype">'+(d.selected?'':shortType(d.type))+'</span><span class="dres">'+(d.session?icon('check',20):'')+'</span>';
 return d.selected?div('plate open',dayButton(d,'face',face),div('in',div('today',div('say','<h1>'+t(types[w.k])+'</h1><p>'+dayInfo(w)+'</p>'),bothViews(w.logged||w.draft?worked(w.logged||w.draft):planned(w.k))),div('go',dayActions(w)),planList(w)?'<p class="cap2">'+t('أعلى وزن في آخر مرة|Top weight last time')+'</p>'+planList(w):''),'<i class="pin"></i>'):dayButton(d,'plate face',face)}).join('');
 return div('station',div('rig',div('cap','<h2>'+t('هذا الأسبوع|This week')+'</h2><p>'+(en?'<b>'+w.done+'</b> of 5 workouts':'<b>'+w.done+'</b> من 5 حصص')+'</p>'),plates,dayLinks()),div('side',signInHint(),recentCard(w),recordCard(w)));
};
workout=()=>{
 const s=session();if(!s)return historyPage();
 const lift=({e,sets,prev})=>'<section class="lift"><div class="between"><h3>'+nameOf(e.id)+'</h3>'+lastDate(prev)+'</div>'+sets.map((z,i)=>div('set'+(showReps?' reps':'')+(z.w!=null?' on':''),'<b>'+(i+1)+'</b><span class="was">'+lastWeight(prev,e.id,i)+'</span>'+(showReps?setInput(e,z,i,'r'):'')+setInput(e,z,i,'w')+'<i class="pin"></i>')).join('')+'</section>';
 return div('log',div('say','<h1>'+t(types[s.k])+'</h1><p id="total">'+setCount(count(s))+'</p>',logTop(s)),bothViews(worked(s)))+div('loggrid',...logGroups(s).map(g=>div('card workout','<h2>'+sticker(muscleOf(g.list[0].e),worked(s)[muscleOf(g.list[0].e)])+t(groups[g.g])+'</h2>',...g.list.map(lift))))+removeButton()+logFoot(s);
};
let edited=null;
const setRows=()=>[...document.querySelectorAll('.set')],isEmpty=r=>!r.querySelector('.weight').value;
function nextSet(){const rows=setRows(),at=edited?rows.findIndex(r=>{const w=r.querySelector('.weight');return w.dataset.ex===edited.ex&&w.dataset.i===edited.i}):rows.findLastIndex(r=>!isEmpty(r));return rows.slice(at+1).find(isEmpty)||rows.find(isEmpty)}
function pinTo(row){for(const r of setRows())r.classList.toggle('next',r===row)}
document.addEventListener('input',ev=>{const el=ev.target;if(!el.matches('.weight'))return;edited={ex:el.dataset.ex,i:el.dataset.i};el.closest('.set')?.classList.toggle('on',!!el.value&&!el.classList.contains('invalid'))});
document.addEventListener('focusin',ev=>{const r=ev.target.closest('.set');if(r)pinTo(r)});
document.addEventListener('focusout',ev=>{if(ev.target.closest('.set')&&!ev.relatedTarget?.closest?.('.set'))pinTo(nextSet())});
document.addEventListener('input',ev=>{if(!ev.target.matches('.weight')||!session())return;const now=worked(session());for(const m of document.querySelectorAll('.lit'))if(m.dataset.g in now)m.querySelector('.work').style.opacity=.3+.7*now[m.dataset.g]});
// Progress: touch a muscle to see its exercises. The menu below does the same for keyboards and screen readers.
{const base=progress;progress=()=>{const html=base(),e=data.plan.ex.find(x=>x.id===filter.id),lit=filter.g===''?(e?{[muscleOf(e)]:1}:{}):{[filter.g]:1};
 return div('placard pick',div('say','<h1>'+t('تطور الأداء|Progress')+'</h1><p>'+t('المس عضلة لعرض تمارينها.|Tap a muscle to see its exercises.')+'</p>'+act('reset',t('عرض كل العضلات|Show all muscles'),'link')),bothViews(lit,true))+html.replace(/^<div class="between pagehead">.*?<\/button><\/div>/s,'')}}
document.addEventListener('click',ev=>{const m=ev.target.closest('[data-tap]');if(m){filter={...filter,g:m.dataset.tap,id:''};draw()}});
// Light or dark: follows the device until the button is used, then keeps that choice on this device.
// It only changes colours. The page is not redrawn, so a half-typed weight stays where it is.
const deviceDark=matchMedia('(prefers-color-scheme:dark)');
const isDark=()=>document.documentElement.dataset.theme==='dark';
const themeIcon=()=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+(isDark()?'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.400 1.400m11.200 11.200L19 19M5 19l1.400-1.400M17.600 6.400 19 5':'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z')+'"/></svg>';
function setTheme(dark){
 document.documentElement.dataset.theme=dark?'dark':'light';
 $('meta[name=theme-color]').content=dark?'#14171a':'#c6cccf';
 const b=$('#theme');if(b){b.innerHTML=themeIcon();b.setAttribute('aria-pressed',String(dark))}
}
const savedTheme=()=>{try{return localStorage.getItem('gym.theme')}catch{return null}};
{const base=header;header=()=>{base();$('#tools [data-act=lang]').insertAdjacentHTML('afterend','<button type="button" id="theme" aria-label="'+t('الوضع الداكن|Dark mode')+'" title="'+t('الوضع الداكن|Dark mode')+'" aria-pressed="'+isDark()+'">'+themeIcon()+'</button>')}}
document.addEventListener('click',ev=>{if(!ev.target.closest('#theme'))return;const dark=!isDark();try{localStorage.setItem('gym.theme',dark?'dark':'light')}catch{}setTheme(dark)});
deviceDark.addEventListener('change',ev=>{if(!savedTheme())setTheme(ev.matches)});
setTheme(savedTheme()?savedTheme()==='dark':deviceDark.matches);
draw();
