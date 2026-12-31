'use strict';
const $=s=>document.querySelector(s);
let en=(()=>{try{return localStorage.getItem('gym.language')==='en'}catch{return false}})(),page='home',selected=today(),active='',showReps=false,filter={g:'',id:'',from:'',to:''},historyDay='',timer;
const t=s=>String(s).split('|')[en?1:0]||String(s).split('|')[0];
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 train:'M2 10v4m3-8v12m3-10v8m8-8v8m3-10v12m3-8v4M8 12h8',
 history:'M4 6v5h5M4.5 10a8 8 0 1 1 1.6 7M12 8v5l3 2',
 progress:'M3 4v16h18M7 14l4-5 4 3 6-8m-5 0h5v5',
 data:'M3 6c0-5 18-5 18 0s-18 5-18 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
 play:'M7 4v16l13-8Z',check:'m4 12 5 5L20 6',back:'M20 12H4m7-7-7 7 7 7',
 trophy:'M7 4h10v5c0 10-10 10-10 0ZM7 6H3q0 7 5 7m9-7h4q0 7-5 7m-4 3v4m-5 1h10',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 lock:'M5 10h14v11H5Zm3 0V7a4 4 0 1 1 8 0v3m-4 4v3',
 edit:'M4 20l1-5L17 3l4 4L9 19zm10-14 4 4',
 cal:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18',
 add:'M4 12h16M12 4v16',close:'m6 6 12 12M18 6 6 18',
 right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',refresh:'M20 5v6h-6M4 19v-6h6M20 11a8 8 0 0 0-15-3m-1 5a8 8 0 0 0 15 3'
};
const icon=(s,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(s==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[s]+'"/></svg>';
const act=(a,label,c='',i='',args='')=>'<button type="button" data-act="'+a+'" class="'+c+'" '+args+'>'+(i?icon(i):'')+label+'</button>';
const wrap=(tag,cls,inner)=>'<'+tag+' class="'+cls+'">'+inner+'</'+tag+'>';
const div=(c,...parts)=>wrap('div',c,parts.join('')),small=v=>wrap('small','',v),card=v=>div('card',v),heading=(v,a='')=>div('between section','<h2>'+v+'</h2>'+a);
const nameOf=id=>h(t(data.plan.ex.find(x=>x.id===id)?.label||id));
const units=()=>data.plan.unit;
const weight=v=>v==null||v<0?'—':'<bdi>'+display(v,units())+' '+units()+'</bdi>';
const stamp=(date,opts={day:'numeric',month:'short',year:'numeric'})=>asDate(date).toLocaleDateString(en?'en-GB':'ar-EG-u-nu-latn',opts);
const session=()=>data.sessions.find(x=>x.id===active);
const finished=()=>data.sessions.filter(x=>x.done).sort(byDate);
const field=(label,body)=>'<label>'+label+body+'</label>';
const option=(v,title,value)=>'<option value="'+h(v)+'" '+(String(v)===String(value)?'selected':'')+'>'+h(title)+'</option>';
const groupSelect=(id,val,all)=>'<select id="'+id+'">'+(all?option('',t('كل العضلات|All muscles'),val):'')+groups.map((g,i)=>option(i,t(g),val)).join('')+'</select>';
function toast(msg){const el=$('#toast');el.textContent=msg;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3800)}
function modal(title,inner){const m=$('#modal');m.innerHTML=div('between','<h2>'+title+'</h2>'+act('close','','ghost','close','aria-label="'+t('إغلاق|Close')+'"'))+div('stack',inner);if(!m.open)m.showModal()}
let onConfirm;
function ask(title,msg,yes,fn,danger=false){onConfirm=fn;modal(title,'<p>'+msg+'</p>'+act('yes',yes,danger?'warn':'primary')+act('close',t('إلغاء|Cancel'),'ghost'))}
function go(to,opts={}){if(!validInputs())return;$('#modal').close();page=to;active=opts.id||'';historyDay=opts.day||'';if(to==='home'&&!opts.keep)selected=today();draw();scrollTo(0,0)}
function validInputs(){const bad=$('.invalid');if(!bad)return true;bad.focus();toast(t('راجع القيمة المحددة|Check the highlighted value'));return false}
function header(){
 document.documentElement.dir=en?'ltr':'rtl';document.documentElement.lang=en?'en':'ar';
 $('#tools').innerHTML=act('data','<i class="dot '+syncState.color+'"></i>'+t(syncState.label),'status')+act('unit',units())+act('lang',en?'عربي':'EN');
 const current=page==='session'||page==='edit'?'train':page;
 $('#nav').innerHTML=['home','train','history','progress','data'].map((x,i)=>act(x,t(['الرئيسية|Home','التمارين|Workouts','السجل|History','التقدم|Progress','بياناتي|My Data'][i]),'',x,current===x?'aria-current="page"':'')).join('');
}
const pageHead=(title,extra='')=>div('between pagehead','<h1>'+title+'</h1>'+extra);
function draw(){header();$('#main').innerHTML=({home,history:historyPage,session:workout,train,edit:library,progress,data:myData})[page]()}
function art(){
 const circles=Array.from({length:12},(_,i)=>'<circle cx="'+(69-i*6)+'" r="154" fill="url(#iron)" stroke="#0c0e10" stroke-width=".9"/>').join('');
 return '<svg class="plates" viewBox="0 0 510 360" aria-hidden="true"><defs><linearGradient id="iron" x2=".25" y2="1"><stop stop-color="#90988b"/><stop offset=".12" stop-color="#3a403e"/><stop offset=".42" stop-color="#141718"/><stop offset="1" stop-color="#08090b"/></linearGradient><linearGradient id="face" x2=".8" y2="1"><stop stop-color="#505952"/><stop offset=".45" stop-color="#252a29"/><stop offset="1" stop-color="#101311"/></linearGradient><linearGradient id="bar" x2="0" y2="1"><stop stop-color="#838980"/><stop offset=".25" stop-color="#ecf1d9"/><stop offset=".4" stop-color="#6a6f67"/><stop offset=".8" stop-color="#252b29"/><stop offset="1" stop-color="#aeb4a2"/></linearGradient><linearGradient id="rim" x2=".7" y2="1"><stop stop-color="#e1ff97"/><stop offset=".6" stop-color="#addc4b"/><stop offset="1" stop-color="#5f8219"/></linearGradient><g id="disc">'+circles+'<circle r="154" fill="url(#face)" stroke="#525852" stroke-width="3"/><circle r="140" stroke="#0e1210" fill="none" stroke-width="5"/><circle r="130" stroke="url(#rim)" fill="none" stroke-width="7"/><circle r="75" stroke="#080b0c" stroke-width="6" fill="url(#iron)"/><circle r="61" fill="url(#face)" stroke="#515850" stroke-width="2"/><circle r="38" fill="url(#bar)" stroke="#0f1111" stroke-width="7"/>'+[0,90,180,270].map(a=>'<rect transform="rotate('+a+')" x="-34" y="-113" width="68" height="21" rx="11" stroke="#4e554c" stroke-width="2" fill="#0c100e"/>').join('')+'</g></defs><g transform="translate(274 180) rotate(-24)"><rect x="0" y="-15" width="350" height="30" fill="url(#bar)"/><g transform="scale(.74 1) skewY(8)"><use href="#disc" x="150"/><use href="#disc" x="75"/><use href="#disc"/></g><rect x="-141" y="-22" width="141" height="44" fill="url(#bar)"/><ellipse cx="-140" rx="14" ry="22" fill="#343a39" stroke="#a0a79c" stroke-width="2"/><ellipse cx="-140" rx="8" ry="14" fill="#080b0c"/>'+Array.from({length:14},(_,i)=>'<path d="M-'+(120-i*6)+' -22v44" stroke="#202422" opacity=".42"/>').join('')+'</g></svg>'
}
const setCount=n=>en?n+(n===1?' set':' sets'):n===1?'مجموعة واحدة':n===2?'مجموعتان':n+' '+(n>=3&&n<=10?'مجموعات':'مجموعة');
function sessionLine(s){return act('open:'+s.id,div('row',div('badge',icon(s.done?'check':'edit'))+'<span>'+t(types[s.k])+'<small class="line">'+stamp(s.date)+' · '+(s.done?setCount(count(s)):t('مسودة|Draft'))+'</small></span>')+icon(en?'right':'left'),'list')}
const empty=(title,desc)=>div('empty','<h3>'+title+'</h3><p>'+desc+'</p>');
function home(){
 const all=finished(),start=addDays(selected,-dayIndex(selected)),k=split[dayIndex(selected)],rest=k===5;
 const week=Array.from({length:7},(_,i)=>addDays(start,i)),done=week.filter((d,i)=>split[i]!==5&&all.some(s=>s.date===d&&s.k===split[i])).length;
 const draft=data.sessions.find(s=>!s.done&&s.date===selected&&s.k===k),prev=all[0],past=selected<today();
 let records=[];
 for(const e of data.plan.ex){const list=all.filter(s=>best(s,e.id)>=0);if(!list.length)continue;
 const max=Math.max(...list.map(s=>best(s,e.id)));records.push({id:e.id,w:max,s:list.filter(s=>best(s,e.id)===max).at(-1)})}
 const cap=selected===today()?t('تمرين اليوم|Today’s workout'):t('الجدول|Schedule');
 const title=t(types[k]),info=rest?t('استشفاء واستعداد للحصة القادمة|Recover for your next session'):exercises(data.plan,k).length+' '+t('تمارين|exercises')+' · '+t('3 مجموعات لكل تمرين|3 sets per exercise');
 const hero=div('hero',art()+'<div>'+div('eyebrow',icon('cal',16)+cap+' · '+stamp(selected,{day:'numeric',month:'short'}))+'<h1>'+title+'</h1><p>'+info+'</p>'+act(rest||selected>today()?'train':draft?'open:'+draft.id:'start:'+k,draft?t('متابعة التمرين|Resume workout'):rest||selected>today()?t('عرض التمارين|View workouts'):past?t('تسجيل حصة|Log workout'):t('ابدأ التمرين|Start workout'),'primary',rest?'train':'play')+'</div>');
 const schedule=heading(t('جدول الأسبوع|Weekly schedule'),div('inline','<bdi dir="ltr">'+done+' / 5</bdi>'+div('gauge',Array.from({length:5},(_,i)=>'<i class="'+(i<done?'on':'')+'"></i>').join(''))))+div('week',week.map((d,i)=>act('day:'+d,small(t(days[i]))+'<b>'+Number(d.slice(-2))+'</b>'+t(['علوي|Upper','سفلي|Lower','دفع|Push','سحب|Pull','أرجل|Legs','راحة|Rest'][split[i]])+'<i></i>','day '+(selected===d?'selected ':'')+(split[i]===5?'rest ':'')+(all.some(s=>s.date===d)?'finished':''),'','aria-pressed="'+(selected===d)+'"')).join(''));
 const recent=card(div('between','<h2>'+t('آخر حصة|Last workout')+'</h2>'+act('history',t('السجل|History'),'link'))+(prev?sessionLine(prev)+div('divider','')+div('between',small(t('أعلى وزن|Top weight')),weight(Math.max(...Object.keys(prev.sets).map(id=>best(prev,id))))):empty(t('لا توجد حصص مكتملة|No finished workouts'),t('بعد إنهاء أول حصة، سيظهر ملخصها هنا.|Finish a workout to see your summary here.'))));
 const pr=card(div('between','<h2>'+t('أحدث الأرقام الشخصية|Recent records')+'</h2>'+wrap('span','green',icon('trophy')))+(records.length?records.sort((a,b)=>byDate(a.s,b.s)).slice(0,3).map(r=>act('trend:'+r.id,nameOf(r.id), 'list').replace('</button>',wrap('span','green',weight(r.w))+'</button>')).join(''):empty(t('بانتظار أول رقم|Your first record awaits'),t('يُحسب أفضل وزن لكل تمرين من الحصص المكتملة.|Your best weight for each exercise appears here.'))));
 const signInHint=configured&&!account?act('data',t('سجّل الدخول لمزامنة التمارين|Sign in to sync your workouts'),'wide chip active','lock'):'';
 return hero+(signInHint?div('section',signInHint):'')+schedule+div('between',act('day:'+today(),selected===today()?stamp(selected,{weekday:'long',day:'numeric',month:'long'}):t('العودة لليوم|Back to today'),'ghost')+act('dayhistory',t('سجل اليوم المحدد|View day history'),'link'))+div('grid',recent+pr)
}
function train(){
 const drafts=data.sessions.filter(s=>!s.done).sort(byDate);
 return pageHead(t('التمارين|Workouts'),act('edit',t('تعديل الخطة|Edit plan'),'','edit'))+div('stack',card(field(t('تاريخ الحصة|Session date'),'<input type="date" id="newDate" max="'+today()+'" value="'+(selected>today()?today():selected)+'">')+types.slice(0,5).map((v,i)=>act('new:'+i,div('row',div('badge',icon('train'))+'<span>'+t(v)+'<small class="line">'+t(days[split.indexOf(i)])+' · '+exercises(data.plan,i).length+' '+t('تمارين|exercises')+'</small></span>')+icon('add'),'list')).join(''))+(drafts.length?card('<h2>'+t('متابعة الحصص|Resume a workout')+'</h2>'+drafts.map(sessionLine).join('')):''))
}
function historyPage(){
 const list=data.sessions.filter(s=>!historyDay||s.date===historyDay).sort(byDate);
 return pageHead(t('سجل التمارين|History'),act('train',t('حصة جديدة|New workout'),'primary','add'))+div('stack',div('row',field(t('تاريخ الحصة|Session date'),'<input type="date" id="historyDay" value="'+historyDay+'">')+act('history',t('عرض الكل|Show all'),'link'))+card(list.length?list.map(sessionLine).join(''):empty(t('لا توجد حصص|No workouts'),t('ابدأ حصة جديدة أو اختر تاريخًا آخر.|Start a workout or choose another date.'))))
}
function workout(){
 const s=session();if(!s)return historyPage();
 const ordered=exercises(data.plan,s.k),list=[...ordered,...data.plan.ex.filter(e=>!ordered.includes(e))].filter(e=>Object.hasOwn(s.sets,e.id)),prior=finished().filter(x=>byDate(x,s)>0);
 const group=e=>s.k===3&&e.id==='ex7'&&e.g===2?10:e.g;
 function exercise(e){
 const prev=prior.find(x=>best(x,e.id)>=0),last=prev?'<bdi>'+prev.sets[e.id].map(x=>display(x.w,units())===''?'–':display(x.w,units())).join(' / ')+' '+units()+'</bdi>':'—';
 const fields=s.sets[e.id].map((z,i)=>{
 const input=(key,value)=>'<input class="'+(key==='r'?'rep':'weight')+'" data-ex="'+e.id+'" data-i="'+i+'" data-key="'+key+'" autocomplete="off" inputmode="'+(key==='r'?'numeric':'decimal')+'" aria-label="'+nameOf(e.id)+' '+(i+1)+' '+(key==='r'?t('تكرارات|Reps'):units())+'" placeholder="'+(key==='r'?t('تكرار|Reps'):units())+'" value="'+(value??'')+'">';
 return field(t('مجموعة|Set')+' '+(i+1),input('w',display(z.w,units()))+(showReps?input('r',z.r):''))
 }).join('');
 return div('exercise','<h3>'+nameOf(e.id)+'</h3>'+small(t('آخر حصة|Previous')+' · '+last)+div('three',fields))
 }
 const cards=[...new Set(list.map(group))].map(g=>div('card workout','<h2>'+t(groups[g])+'</h2>'+list.filter(e=>group(e)===g).map(exercise).join(''))).join('');
 return pageHead(t(types[s.k]),act('history',t('السجل|History'),'','history'))+div('stack',div('between',field(t('تاريخ التمرين|Workout date'),'<input type="date" id="sessionDate" max="'+today()+'" value="'+s.date+'">')+act('reps',t('التكرارات|Reps')+' '+(showReps?'✓':'+'),'chip '+(showReps?'active':'')))+div('between',small(t('حفظ تلقائي|Autosave')+' · '+units()),'<span class="green" id="total">'+setCount(count(s))+'</span>')+div('loggrid',cards)+act('remove',t('حذف الحصة|Delete workout'),'ghost red')+div('row sticky',act('leave',t('حفظ وخروج|Save & exit'))+act('finish',s.done?t('تم|Done'):t('إنهاء التمرين|Finish workout'),'primary','check')))
}
function library(){
 const items=data.plan.ex.filter(e=>!e.hidden);
 return pageHead(t('خطة التمارين|Exercise plan'),act('train',t('رجوع|Back')))+div('stack',act('custom',t('إضافة تمرين|Add exercise'),'primary','add')+card(items.map(e=>act('custom:'+e.id,'<span>'+nameOf(e.id)+'<small class="line">'+t(groups[e.g])+' · '+[...e.days].map(k=>t(types[k])).join(' / ')+'</small></span>'+icon('edit'),'list')).join('')))
}
function editExercise(id){
 const e=data.plan.ex.find(x=>x.id===id)||{label:'',g:0,days:''};
 const [ar,english]=e.label.split('|');
 modal(t(id?'تعديل التمرين|Edit exercise':'إضافة تمرين|Add exercise'),field(t('الاسم بالعربية|Arabic name'),'<input id="arName" dir="rtl" maxlength="72" value="'+h(ar)+'">')+field(t('الاسم بالإنجليزية|English name'),'<input id="enName" dir="ltr" maxlength="72" value="'+h(english)+'">')+field(t('العضلة|Muscle'),groupSelect('exGroup',e.g,false))+small(t('أيام التمرين|Workout days'))+div('fields',types.slice(0,5).map((x,i)=>'<label class="pair"><input type="checkbox" value="'+i+'" '+(e.days.includes(i)?'checked':'')+'>'+t(x)+'</label>').join(''))+'<p class="red" id="formError"></p>'+act('apply:'+(id||''),t('حفظ|Save'),'primary')+(id?act('drop:'+id,t('إزالة من الخطة|Remove from plan'),'warn'):''))
}
function progress(){
 const all=finished(),choices=data.plan.ex.filter(e=>(!e.hidden||all.some(s=>best(s,e.id)>=0))&&(filter.g===''||e.g===+filter.g||(e.id==='ex7'&&e.g===2&&filter.g==='10')));
 if(!choices.some(e=>e.id===filter.id))filter.id=choices.find(e=>all.some(s=>best(s,e.id)>=0))?.id||choices[0]?.id||'';
 const id=filter.id,rows=all.filter(s=>(!filter.from||s.date>=filter.from)&&(!filter.to||s.date<=filter.to)&&best(s,id)>=0).reverse(),values=rows.map(s=>best(s,id));
 const controls=div('fields',field(t('العضلة|Muscle'),groupSelect('g',filter.g,true))+field(t('التمرين|Exercise'),'<select id="id">'+choices.map(e=>option(e.id,t(e.label),id)).join('')+'</select>')+['from','to'].map((key,i)=>field(i?t('إلى|To'):t('من|From'),'<input type="date" id="'+key+'" value="'+filter[key]+'">')).join(''));
 const latest=values.at(-1),top=Math.max(...values),change=delta(latest,values[0]),diff=delta(latest,values.at(-2));
 const pct=x=>x==null||!isFinite(x)?'—':'<bdi>'+(x>0?'+':'')+Number(x.toFixed(1))+'%</bdi>';
 const stat=(label,v,color='')=>card(small(label)+wrap('b','value '+color,v));
 const summary=div('stats',stat(t('آخر وزن|Latest'),weight(latest))+stat(t('الرقم الشخصي|Best'),weight(top),'green')+stat(t('من البداية|Overall'),pct(change),change<0?'red':'green'));
 const lo=Math.min(...values),x=i=>values.length===1?180:16+328*i/(values.length-1),y=v=>lo===top?78:141-120*(v-lo)/(top-lo);
 const pts=values.map((v,i)=>[x(i),y(v)].join(',')).join(' ');
 const plot='<svg dir="ltr" class="chart" viewBox="0 0 360 162" preserveAspectRatio="none" role="group" aria-label="'+t('أعلى وزن في كل حصة|Top weight per workout')+'"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#c5fa59" stop-opacity=".25"/><stop offset="1" stop-color="#c5fa59" stop-opacity="0"/></linearGradient></defs>'+[21,81,141].map(z=>'<path d="M5 '+z+'h350" stroke="#343b40" stroke-dasharray="4 4"/>').join('')+'<polygon points="16,157 '+pts+' 344,157" fill="url(#area)"/><polyline points="'+pts+'" fill="none" stroke="#c5fa59" stroke-width="3" stroke-linejoin="round"/>'+values.map((v,i)=>'<g role="button" tabindex="0" class="point" aria-label="'+h(stamp(rows[i].date))+' '+display(v,units())+' '+units()+'" data-act="point:'+rows[i].id+'"><circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(values.length>35?2:5)+'" fill="#c5fa59" stroke="#23291e" stroke-width="2"/><circle cx="'+x(i)+'" cy="'+y(v)+'" r="13" fill="transparent"/></g>').join('')+'</svg>';
 const graph=card(div('between trend','<h2>'+nameOf(id)+'</h2>'+icon('progress'))+'<div class="green" id="point">'+(latest==null?'':stamp(rows.at(-1).date)+' · '+weight(latest))+'</div>'+div('plot',plot)+div('between',small(stamp(rows[0]?.date||today()))+small(stamp(rows.at(-1)?.date||today())))+div('divider','')+div('between',t('مقارنة بالحصة السابقة|Since previous workout'),pct(diff)));
 const list=card('<h2>'+t('سجل الأوزان|Set history')+'</h2>'+rows.slice().reverse().map(s=>act('open:'+s.id,small(stamp(s.date))+'<bdi>'+s.sets[id].map(z=>z.w==null?'–':display(z.w,units())).join(' / ')+' '+units()+'</bdi>','list')).join(''));
 return pageHead(t('تطور الأداء|Progress'),act('reset',t('إعادة الضبط|Reset'),'ghost','refresh'))+div('stack',card(controls)+(rows.length?summary+div('grid',graph+list):card(empty(t('لا توجد أوزان بعد|No weights yet'),t('أكمل تمرينًا أو غيّر الفلاتر لعرض تقدمك.|Finish a workout or adjust your filters to see progress.')))))
}
function myData(){
 const cloud=!!account;
 const accountInfo=cloud?'<p dir="auto">'+h(account.email)+'</p>':configured?t('سجّل الدخول لمزامنة سجلك بين الأجهزة. سجلات هذا المتصفح تبقى منفصلة، ويمكن نقلها بنسخة احتياطية.|Sign in to sync across devices. Local workouts stay separate. Use a backup to transfer them.'):t('تُحفظ التمارين في هذا المتصفح فقط. المزامنة السحابية غير مفعّلة. احفظ نسخة احتياطية قبل مسح بيانات المتصفح.|Workouts are saved only in this browser. Cloud sync is off. Download a backup before clearing browser data.');
 const notice=t('عند استخدام السحابة، لا يرى المستخدمون الآخرون سجلك. يمكن لمسؤول Firebase قراءة بيانات الحساب والتمارين وإدارتها. استخدم جهازًا شخصيًا لأن السجلات تُحفظ على الجهاز للعمل دون اتصال.|With cloud sync, other users cannot see your log. The Firebase administrator can read and manage your account and workouts. Use a personal device because records are cached for offline use.');
 const box=card(div('stack',div('row',icon('lock')+'<h2>'+t(syncState.label)+'</h2>')+'<p>'+accountInfo+'</p>'+div('sub',notice)+(verifyMode&&configured?act('verify',t('فحص أذونات القراءة|Check read access'),'','lock'):'')+(configured?act(cloud?'logout':'login',cloud?t('تسجيل الخروج|Sign out'):t('المتابعة بحساب Google|Continue with Google'),'primary'):'')));
 return pageHead(t('بياناتي|My Data'))+div('grid',div('stack',box+card(div('between','<h2>'+t('وحدة الوزن|Weight unit')+'</h2>'+act('unit',units(),'chip active'))+div('between',t('الحصص المكتملة|Completed workouts'),finished().length)+div('between',t('المسودات|Drafts'),data.sessions.length-finished().length)))+div('stack',card(div('stack','<h2>'+t('التصدير والاستعادة|Export & restore')+'</h2>'+div('sub',t('ملف CSV يفتح في Excel. النسخة الكاملة تشمل الخطة والحصص والمسودات ووحدة الوزن. احتفظ بالملفات في مكان آمن.|CSV opens in Excel. The full backup includes your plan, sessions, drafts and weight unit. Store these files privately.'))+act('csv',t('تصدير الأوزان · CSV|Export weights · CSV'),'primary','save')+act('backup',t('تنزيل نسخة كاملة · JSON|Download full backup · JSON'),'','save')+act('import',t('استيراد نسخة احتياطية|Import backup'),'','refresh')+'<input hidden type="file" id="restore" accept=".json,application/json">'))+act('wipe',cloud?t('حذف بيانات التمارين السحابية|Delete cloud workout data'):t('حذف بيانات التمارين المحلية|Delete local workout data'),'warn')) );
}
function download(content,type,ext){
 const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download='GymLog-'+today()+'.'+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
async function restore(file){
 if(!file)return;
 try{
 if(file.size>25000000)throw Error();
 const source=validateBackup(JSON.parse(await file.text()));
 const ids=new Set(data.sessions.map(s=>s.id)),added=source.sessions.filter(s=>!ids.has(s.id));
 const unused=!data.sessions.length&&data.plan.ex.length===preset.length&&data.plan.ex.every((e,i)=>!e.hidden&&['id','label','g','days'].every(k=>e[k]===preset[i][k]));
 const ex=source.plan.ex.filter(e=>!data.plan.ex.some(b=>b.id===e.id));
 const next={plan:unused?source.plan:{...data.plan,ex:[...data.plan.ex,...ex]},sessions:[...data.sessions,...added]};
 const msg=t('حصص جديدة|New sessions')+' · '+added.length+'<br>'+t('سيتم تخطي الحصص المكررة. إذا كانت لديك خطة معدلة، ستبقى كما هي.|Duplicate sessions are skipped. Your existing custom plan will be retained.');
 ask(t('استيراد النسخة؟|Import backup?'),msg,t('استيراد|Import'),()=>{saveBatch(next,[next.plan,...added],[]);draw()})
 }catch{toast(t('ملف النسخة غير صالح. لم تتغير البيانات.|Invalid backup. Nothing changed.'))}
}
function start(k,date){
 if(!date||date>today()){toast(t('اختر تاريخ اليوم أو تاريخًا سابقًا|Choose today or a past date'));return}
 if(!exercises(data.plan,k).length){go('edit');return}
 const s=newSession(date,k,data.plan);data.sessions.push(s);save(s);showReps=false;go('session',{id:s.id})
}
function switchUnit(){data.plan.unit=units()==='KG'?'LB':'KG';save(data.plan);draw()}
function openSession(id){const s=data.sessions.find(x=>x.id===id);if(!s)return;showReps=Object.values(s.sets).flat().some(z=>z.r!=null);go('session',{id})}
async function showReadCheck(){
 if(!verifyMode||!configured)return;
 const title=t('فحص أذونات القراءة|Check read access');
 modal(title,'<p>'+t('جارٍ فحص الخادم…|Checking the server…')+'</p>');
 const sheet=$('#modal'), generation=epoch;
 const rows=await checkAccess().catch(()=>null);
 if(!sheet.open||generation!==epoch||sheet.querySelector('h2')?.textContent!==title)return;
 if(!rows?.length){modal(title,'<p>'+t('الفحص غير متاح. تحقق من الاتصال.|Check unavailable. Verify the connection.')+'</p>');return}
 const who={owner:'حسابي|Own account',other:'حساب تجريبي آخر|Other test UID',signedOut:'دون تسجيل الدخول|Signed out'};
 const outcomes={allowed:'مسموح|Allowed',denied:'مرفوض|Denied',error:'تعذّر الفحص|Inconclusive'};
 modal(title,rows.map(r=>div('between',t(who[r.who])+' · '+r.kind,wrap('b',r.pass?'green':'red',t(outcomes[r.outcome])))).join('')+
   small(t('قراءة فقط. لا يفحص هذا الاختبار الكتابة أو الحذف.|Read only. Writes and deletes are not tested.')));
}
function handle(a){
 if(account&&!ready&&!['logout','lang','close','data','backup','csv','verify'].includes(a)){toast(t('انتظر تحميل البيانات أو سجّل الخروج|Wait for your log to load or sign out'));return}
 const [key,id]=a.split(':'),s=session();
 if(key==='close'){$('#modal').close();return}
 if(key==='yes'){$('#modal').close();onConfirm();return}
 if(!validInputs())return;
 switch(key){
 case 'lang':en=!en;try{localStorage.setItem('gym.language',en?'en':'ar')}catch{}draw();break;
 case 'unit':switchUnit();break;
 case 'day':selected=id;draw();break;
 case 'dayhistory':go('history',{day:selected});break;
 case 'start':start(+id,selected);break;
 case 'new':start(+id,$('#newDate').value);break;
 case 'open':openSession(id);break;
 case 'reps':showReps=!showReps;draw();break;
 case 'leave':go('history');break;
 case 'finish':
 if(!count(s)||Object.values(s.sets).flat().some(z=>z.w==null&&z.r!=null)){toast(t('أدخل الوزن لكل مجموعة مسجّلة|Enter a weight for each logged set'));return}
 s.done=true;save(s);go('home');if(syncState.color!=='error')toast(t(account?'اكتملت الحصة|Workout complete':'تم حفظ الحصة|Workout saved'));break;
 case 'remove':ask(t('حذف الحصة؟|Delete workout?'),stamp(s.date)+' · '+t(types[s.k]),t('تأكيد الحذف|Confirm deletion'),()=>{saveBatch({plan:data.plan,sessions:data.sessions.filter(x=>x.id!==s.id)},[],[s.id]);go('history')},true);break;
 case 'custom':editExercise(id);break;
 case 'drop':ask(t('إزالة التمرين؟|Remove exercise?'),t('ستبقى جميع الحصص المسجلة محفوظة.|All recorded workouts will be kept.'),t('إزالة|Remove'),()=>{data.plan.ex.find(e=>e.id===id).hidden=true;save(data.plan);draw()},true);break;
 case 'apply':{
 const ar=$('#arName').value.trim(),english=$('#enName').value.trim(),g=+$('#exGroup').value,days=[...document.querySelectorAll('dialog input:checked')].map(x=>x.value).join('');
 if(!(ar||english)||!days||(ar+english).includes('|')){$('#formError').textContent=t('أدخل اسمًا صالحًا واختر يومًا على الأقل.|Enter a name and select at least one day. Avoid vertical bars.');return}
 const item={id:id||crypto.randomUUID(),g,days,label:[ar||english,english||ar].join('|')};
 if(id)Object.assign(data.plan.ex.find(e=>e.id===id),item);else data.plan.ex.push(item);
 save(data.plan);$('#modal').close();draw();break
 }
 case 'reset':filter={id:'',g:'',from:'',to:''};draw();break;
 case 'trend':filter={id,g:'',from:'',to:''};go('progress');break;
 case 'point':$('#point').innerHTML=stamp(data.sessions.find(x=>x.id===id).date)+' · '+weight(best(data.sessions.find(x=>x.id===id),filter.id));break;
 case 'csv':download(csv(data),'text/csv;charset=utf-8','csv');break;
 case 'backup':download(JSON.stringify({version:1,plan:data.plan,sessions:data.sessions},null,2),'application/json','json');break;
 case 'import':$('#restore').click();break;
 case 'wipe':ask(t('حذف كل بيانات التمارين؟|Delete all workout data?'),t('سيتم حذف الحصص والمسودات والخطة المخصصة في هذا السجل. صدّر نسخة أولًا. لا يؤدي هذا إلى حذف حساب Google.|All sessions, drafts and custom exercises in this log will be removed. Export first. This does not delete your Google account.'),t('حذف بياناتي|Delete my data'),()=>{saveBatch({plan:defaultPlan(),sessions:[]},[],['plan',...data.sessions.map(x=>x.id)]);go('data')},true);break;
 case 'verify':showReadCheck();break;
 case 'login':logIn();break;
 case 'logout':logOut();break;
 default:if(['home','train','edit','history','progress','data'].includes(key))go(key)
 }
}
document.addEventListener('click',ev=>{const btn=ev.target.closest('[data-act]');if(btn)handle(btn.dataset.act)});
document.addEventListener('keydown',e=>{if(e.target.matches('.point')&&['Enter',' '].includes(e.key)){e.preventDefault();handle(e.target.dataset.act)}});
document.addEventListener('input',ev=>{
 const el=ev.target;if(!el.dataset.ex)return;
 const {ex,i,key}=el.dataset,s=session(),raw=numeric(el.value),v=raw===''?null:+raw;
 const good=raw===''||(key==='r'?/^\d{1,4}$/.test(raw)&&v>=1:/^(?:\d{1,6}(?:\.\d{0,3})?|\.\d{1,3})$/.test(raw)&&kg(v,units())<=100000);
 el.classList.toggle('invalid',!good);el.setAttribute('aria-invalid',String(!good));if(!good)return;
 s.sets[ex][i][key]=v==null?null:key==='w'?kg(v,units()):v;
 if(!count(s))s.done=false;
 save(s);$('#total').textContent=setCount(count(s))
});
document.addEventListener('change',ev=>{
 const el=ev.target,k=el.id;
 if(k==='historyDay'){historyDay=el.value;draw()}
 if(k==='sessionDate'){if(el.value&&el.value<=today()){session().date=el.value;save(session())}draw()}
 if(Object.hasOwn(filter,k)){filter[k]=el.value;draw()}
 if(k==='restore'){restore(el.files[0]);el.value=''}
});
draw();
connect();
if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast(t('تعذر تفعيل وضع عدم الاتصال|Offline support unavailable')));