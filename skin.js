'use strict';
// GymLog view layer, loaded last. It only replaces page templates.
// Data, validation, storage, sign-in, sync and all button handling stay in model.js, storage.js and app.js.
function weekInfo(){
 const all=finished(),start=addDays(selected,-dayIndex(selected)),k=split[dayIndex(selected)],now=today();
 const week=Array.from({length:7},(_,i)=>{
 const date=addDays(start,i),type=split[i],same=all.filter(s=>s.date===date),planned=type!==5&&same.find(s=>s.k===type);
 return {date,type,day:days[i],rest:type===5,planned:!!planned,session:planned||same[0],selected:date===selected,today:date===now}});
 return {all,week,k,rest:k===5,done:week.filter(d=>d.planned).length,prev:all[0],draft:data.sessions.find(s=>!s.done&&s.date===selected&&s.k===k),future:selected>now,past:selected<now};
}
const shortType=k=>t(['علوي|Upper','سفلي|Lower','دفع|Push','سحب|Pull','أرجل|Legs','راحة|Rest'][k]);
const topOf=s=>Math.max(...Object.keys(s.sets).map(id=>best(s,id)));
const dayButton=(d,cls,inner)=>act('day:'+d.date,inner,cls+(d.selected?' selected':'')+(d.rest?' rest':'')+(d.session?' finished':''),'','aria-pressed="'+d.selected+'"'+(d.today?' aria-current="date"':''));
const dayInfo=w=>w.rest?t('استشفاء واستعداد للحصة القادمة|Recover for your next session'):exercises(data.plan,w.k).length+' '+t('تمارين|exercises')+' · '+t('3 مجموعات لكل تمرين|3 sets per exercise');
const dayCaption=()=>(selected===today()?t('تمرين اليوم|Today’s workout'):t('الجدول|Schedule'))+' · '+stamp(selected,{weekday:'long',day:'numeric',month:'long'});
const startButton=w=>act(w.rest||w.future?'train':w.draft?'open:'+w.draft.id:'start:'+w.k,w.draft?t('متابعة التمرين|Resume workout'):w.rest||w.future?t('عرض التمارين|View workouts'):w.past?t('تسجيل حصة|Log workout'):t('ابدأ التمرين|Start workout'),'primary start',w.rest||w.future?'train':'play');
const dayLinks=()=>div('between daylinks',selected===today()?'<span></span>':act('day:'+today(),t('العودة لليوم|Back to today'),'ghost','refresh'),act('dayhistory',t('سجل اليوم المحدد|View day history'),'link'));
const signInHint=()=>configured&&!account?div('signin',act('data',t('سجّل الدخول لمزامنة التمارين|Sign in to sync your workouts'),'wide chip active','lock')):'';
function personalRecords(all){
 const list=[];
 for(const e of data.plan.ex){const rows=all.filter(s=>best(s,e.id)>=0);if(!rows.length)continue;
 const w=Math.max(...rows.map(s=>best(s,e.id)));list.push({id:e.id,w,s:rows.filter(s=>best(s,e.id)===w).at(-1)})}
 return list.sort((a,b)=>byDate(a.s,b.s)).slice(0,3);
}
const recordRows=all=>personalRecords(all).map(r=>act('trend:'+r.id,'<span>'+nameOf(r.id)+'<small class="line">'+stamp(r.s.date)+'</small></span><span class="mark">'+weight(r.w)+'</span>','list')).join('');
const recentCard=w=>card(div('between','<h2>'+t('آخر حصة|Last workout')+'</h2>'+act('history',t('السجل|History'),'link'))+(w.prev?sessionLine(w.prev)+div('between lastline',small(t('أعلى وزن|Top weight')),wrap('b','',weight(topOf(w.prev)))):empty(t('لا توجد حصص مكتملة|No finished workouts'),t('بعد إنهاء أول حصة، سيظهر ملخصها هنا.|Finish a workout to see your summary here.'))));
const recordCard=w=>card('<h2>'+t('أحدث الأرقام الشخصية|Recent records')+'</h2>'+(recordRows(w.all)||empty(t('بانتظار أول رقم|Your first record awaits'),t('يُحسب أفضل وزن لكل تمرين من الحصص المكتملة.|Your best weight for each exercise appears here.'))));
{const base=draw;draw=()=>{base();document.body.dataset.page=page;document.body.dataset.k=page==='session'?session()?.k??'':page==='home'?split[dayIndex(selected)]:''}}
{const base=sessionLine;sessionLine=s=>base(s).replace('class="badge"','class="badge" data-k="'+s.k+'"')}
// The two totals on My Data used to run into their labels.
{const base=myData;myData=()=>base().replace(/<div class="between">([^<]*\D)(\d+)<\/div>/g,'<div class="between"><span>$1</span><b>$2</b></div>')}

// Stack: the week is a weight stack. The pin marks the chosen day and lifts everything above it.
home=()=>{
 const w=weekInfo();
 const plates=w.week.map(d=>dayButton(d,'plate','<b>'+Number(d.date.slice(-2))+'</b><span class="dname">'+t(d.day)+'</span><span class="dtype">'+shortType(d.type)+'</span><span class="dres">'+(d.session?icon('check',20):'')+'</span>')).join('');
 const rig=div('rig','<div class="cap"><span>'+t('هذا الأسبوع|This week')+'</span><b><bdi dir="ltr">'+w.done+' / 5</bdi></b></div>',plates);
 return div('station','<div class="lead"><p class="cap-date">'+dayCaption()+'</p><h1>'+t(types[w.k])+'</h1><p>'+dayInfo(w)+'</p>'+startButton(w)+signInHint()+'</div>',div('rigwrap',rig,dayLinks()))+div('grid foot',recordCard(w)+recentCard(w));
};
draw();
