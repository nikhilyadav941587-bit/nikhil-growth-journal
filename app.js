const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='nikhil-growth-journal-v1';
const today=()=>new Date().toLocaleDateString('en-CA');
const dateFmt=d=>new Date(d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const defaultRoutine=()=>[
{id:'r1',start:'07:00',end:'07:30',title:'Wake up',description:'Water, hygiene, make bed and get ready',repeat:'daily'},
{id:'r2',start:'07:30',end:'08:30',title:'Movement & breakfast',description:'Walk / strength work and a proper breakfast',repeat:'daily'},
{id:'r3',start:'08:30',end:'09:00',title:'Prepare for the day',description:'Check timetable, pack and commute',repeat:'weekdays'},
{id:'r4',start:'09:00',end:'14:00',title:'College / academic block',description:'Flexible placeholder. Actual classes replace this block when entered in Planner.',repeat:'weekdays',dynamicCollege:true},
{id:'r5',start:'14:00',end:'15:00',title:'Reset & lunch',description:'Meal, short rest and transition',repeat:'daily'},
{id:'r6',start:'15:00',end:'16:30',title:'UPSC foundation',description:'Protected concept study block',repeat:'daily'},
{id:'r7',start:'16:30',end:'17:15',title:'Current affairs & revision',description:'News analysis, notes or spaced revision',repeat:'daily'},
{id:'r8',start:'17:15',end:'18:00',title:'Reading / critical thinking',description:'Independent reading and one written reflection',repeat:'daily'},
{id:'r9',start:'18:00',end:'19:00',title:'Exercise / personal errands',description:'If not completed in the morning',repeat:'daily'},
{id:'r10',start:'19:00',end:'20:00',title:'Creative work',description:'Poetry, SiyasataurSoch or ChandAurShayari',repeat:'daily'},
{id:'r11',start:'20:00',end:'21:00',title:'Dinner & personal time',description:'Rest and connect without compulsive phone use',repeat:'daily'},
{id:'r12',start:'21:00',end:'22:00',title:'Academic catch-up',description:'Assignments, History reading or pending tasks',repeat:'daily'},
{id:'r13',start:'22:00',end:'22:30',title:'Daily review',description:'Journal, expenses and plan tomorrow',repeat:'daily'},
{id:'r14',start:'22:30',end:'23:00',title:'Wind down',description:'Reduce screens and prepare for sleep',repeat:'daily'},
{id:'r15',start:'23:00',end:'23:00',title:'Sleep',description:'Target bedtime',repeat:'daily'}
];
const defaultState=()=>({tasks:[],habits:{},classes:[],study:[],expenses:[],wellbeing:{},journals:{},routineBlocks:defaultRoutine(),settings:{wake:'07:00',sleep:'23:00'}});
let state=load();let activeFilter='all';
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');return {...defaultState(),...saved,routineBlocks:Array.isArray(saved.routineBlocks)?saved.routineBlocks:defaultRoutine()}}catch{return defaultState()}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1900)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const habits=[['Academics','History Honours study','Focused study, revision or coursework'],['Academics','College attendance / coursework','Attend classes or complete assignments'],['UPSC','UPSC foundation','Conceptual preparation, not resource collecting'],['UPSC','Current affairs','Read and analyse important developments'],['Intellectual','Independent reading','History, political theory or non-fiction'],['Intellectual','Critical thinking','Write an argument or question an assumption'],['Intellectual','Communication practice','Speaking, debating or explaining aloud'],['Physical','Exercise / walking','At least 30 minutes of movement'],['Physical','Nutrition and hydration','Eat adequately and hydrate'],['Emotional','Emotional check-in','Name feelings, triggers and needs'],['Emotional','Personal time','Phone-free time and healthy boundaries'],['Creative','Creative expression','Poetry, Dafan Raj or script development']];

function dateTasks(d){return state.tasks.filter(t=>t.date===d)}
function render(){const d=today(),ts=dateTasks(d),done=ts.filter(t=>t.done).length;const habitDone=(state.habits[d]||[]).length;const pct=Math.round((done+habitDone)/(ts.length+habits.length)*100)||0;$('#progressPct').textContent=pct+'%';$('#progressCount').textContent=`${done+habitDone} of ${ts.length+habits.length} tasks & habits complete` ;$('#progressBar').style.width=pct+'%';$('#dateLine').textContent=dateFmt(d);$('#todayLabel').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long'}).toUpperCase();const hour=new Date().getHours();$('#greeting').textContent=hour<12?'Build yourself.':hour<17?'Keep your direction.':'Finish with intention.';
const weekday=new Date(d+'T12:00:00').getDay();
const blocks=(state.routineBlocks||[]).filter(x=>x.repeat==='daily'||(x.repeat==='weekdays'&&weekday>=1&&weekday<=5)||(x.repeat==='weekends'&&(weekday===0||weekday===6))||(x.repeat==='once'&&x.date===d));
const dayClasses=state.classes.filter(c=>c.date===d).sort((a,b)=>a.start.localeCompare(b.start));
const toMinutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const fromMinutes=n=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const isWake=x=>/wake\s*up/i.test(x.title||'');
const isSleep=x=>/^sleep$/i.test((x.title||'').trim());
const anchors=blocks.filter(x=>isWake(x)||isSleep(x)).map(x=>({...x,kind:'routine',protected:true}));
const flexible=blocks.filter(x=>!isWake(x)&&!isSleep(x)&&!(x.dynamicCollege&&dayClasses.length)).sort((a,b)=>a.start.localeCompare(b.start));
const occupied=[...anchors.map(x=>({start:toMinutes(x.start),end:toMinutes(x.end),type:'anchor'})),...dayClasses.map(c=>({start:toMinutes(c.start),end:toMinutes(c.end),type:'class'}))].filter(x=>x.end>x.start);
const placed=[];
const sleepAnchor=anchors.find(isSleep);
const dayEnd=sleepAnchor?toMinutes(sleepAnchor.start):23*60;
let cursor=anchors.find(isWake)?toMinutes(anchors.find(isWake).end):0;
const scheduledFlexible=flexible.map(x=>{
  const duration=Math.max(1,toMinutes(x.end)-toMinutes(x.start));
  let candidate=Math.max(toMinutes(x.start),cursor), found=false, guard=0;
  while(candidate+duration<=dayEnd&&guard++<2000){
    const conflict=[...occupied,...placed].find(o=>candidate<o.end&&candidate+duration>o.start);
    if(!conflict){found=true;break}
    candidate=Math.max(candidate+1,conflict.end);
  }
  if(found){
    const item={...x,start:fromMinutes(candidate),end:fromMinutes(candidate+duration),kind:'routine'};
    const moved=item.start!==x.start;
    placed.push({start:candidate,end:candidate+duration,type:'routine'});
    cursor=candidate+duration;
    return {...item,description:moved?`${x.description||''} · Rescheduled to protect fixed anchors and avoid conflicts`:x.description};
  }
  return {...x,kind:'routine',unscheduled:true,description:`${x.description||''} · No free slot before sleep. Please reschedule this block.`};
});
const routineForDay=[...anchors,...scheduledFlexible];
const timelineItems=routineForDay.concat(dayClasses.map(c=>{
  const conflict=anchors.some(a=>toMinutes(c.start)<toMinutes(a.end)&&toMinutes(c.end)>toMinutes(a.start));
  return {start:c.start,end:c.end,title:c.title,description:'College class · '+c.date+(conflict?' · WARNING: overlaps a protected wake/sleep block':''),kind:'class'};
})).sort((a,b)=>a.start.localeCompare(b.start));
$('#timeline').innerHTML=timelineItems.map(x=>`<div class="time-item ${x.unscheduled?'unscheduled':''}"><span class="time">${x.start}${x.end&&x.end!==x.start?'–'+x.end:''}</span><b>${esc(x.title)}</b><p>${esc(x.description||'')}${x.kind==='class'?' · Timetable':''}</p></div>`).join('')||'<p class="muted">No routine blocks for this day. Add one in Planner.</p>';
$('#routineList').innerHTML=(state.routineBlocks||[]).slice().sort((a,b)=>a.start.localeCompare(b.start)).map(x=>`<div class="routine-editor-row"><div class="task-copy"><b>${esc(x.title)}</b><small>${x.start}–${x.end} · ${x.repeat==='once'?'Once · '+(x.date||'No date'):x.repeat==='weekdays'?'Weekdays':x.repeat==='weekends'?'Weekends':'Every day'}${x.dynamicCollege?' · flexible college block':''}</small></div><button class="secondary small-btn" data-edit-routine="${x.id}">Edit</button><button class="delete" data-delete-routine="${x.id}">×</button></div>`).join('')||'<p class="muted">No routine blocks added.</p>';
$('#todayTasks').innerHTML=ts.slice(0,5).map(taskHTML).join('')||'<p class="muted">No tasks scheduled today. Add one in Task Manager.</p>';
$('#allTasks').innerHTML=state.tasks.filter(t=>activeFilter==='all'||(activeFilter==='open'&&!t.done)||(activeFilter==='done'&&t.done)).sort((a,b)=>a.date.localeCompare(b.date)).map(taskHTML).join('')||'<p class="muted">No tasks here yet.</p>';
$('#taskTotal').textContent=`${done}/${ts.length}`;$('#studyTotal').textContent=(state.study.filter(s=>s.date===d).reduce((a,b)=>a+b.minutes,0)/60).toFixed(1)+'h';const wb=state.wellbeing[d]||{};$('#moveTotal').textContent=(wb.exercise||0)+' min';$('#water').value=wb.water||0;$('#exercise').value=wb.exercise||0;$('#sleepHours').value=wb.sleep||7;
const groups=[...new Set(habits.map(h=>h[0]))];$('#habitList').innerHTML=groups.map(g=>`<div class="habit-group"><h3>${g}</h3>${habits.filter(h=>h[0]===g).map(h=>`<label class="habit-row"><input type="checkbox" data-habit="${esc(h[1])}" ${(state.habits[d]||[]).includes(h[1])?'checked':''}><span>${esc(h[1])}<small>${esc(h[2])}</small></span></label>`).join('')}</div>`).join('');
const selected=$('#selectedDate').value||d;$('#selectedDate').value=selected;$('#daySummary').textContent=`${dateFmt(selected)} · ${dateTasks(selected).filter(t=>t.done).length}/${dateTasks(selected).length} tasks complete · ${(state.habits[selected]||[]).length}/${habits.length} habits complete`;
$('#classList').innerHTML=state.classes.filter(c=>c.date===selected).map(c=>`<div class="task-row"><div class="task-copy"><b>${esc(c.title)}</b><small>${c.start}–${c.end}</small></div><button class="delete" data-delete-class="${c.id}">×</button></div>`).join('')||'<p class="muted">No college blocks for this date.</p>';
$('#studyLog').innerHTML=state.study.filter(s=>s.date===selected).map(s=>`<div class="task-row"><div class="task-copy"><b>${esc(s.subject)}</b><small>${s.minutes} minutes</small></div><button class="delete" data-delete-study="${s.id}">×</button></div>`).join('')||'<p class="muted">No study sessions logged for this date.</p>';
const goals=[['Academic excellence','History Honours at Ramjas, strong historical understanding and scholarship.','graduation-cap'],['UPSC CSE 2030','Build foundations progressively alongside college.','landmark'],['Political understanding','Political theory, constitutional knowledge and future postgraduate study at JNU.','scale'],['Physical development','Strength, fitness, nutrition and sustainable sleep.','dumbbell'],['Emotional independence','Boundaries, self-respect, inner stability and balanced relationships.','heart'],['Creative identity','Poetry, Dafan Raj, SiyasataurSoch and ChandAurShayari.','feather']];$('#goalGrid').innerHTML=goals.map(g=>`<article class="goal-card"><div class="eyebrow">LIFE PILLAR</div><h3>${g[0]}</h3><p>${g[1]}</p><span class="goal-status">LONG-TERM DIRECTION</span></article>`).join('');
const month=d.slice(0,7),ex=state.expenses.filter(e=>e.date.startsWith(month));$('#monthSpend').textContent='₹'+ex.reduce((a,b)=>a+b.amount,0).toLocaleString('en-IN');
const last7=Array.from({length:7},(_,i)=>{const x=new Date();x.setDate(x.getDate()-6+i);return x.toLocaleDateString('en-CA')});const weeklyHabit=last7.reduce((n,day)=>n+(state.habits[day]||[]).length,0);const weeklyTasks=state.tasks.filter(t=>last7.includes(t.date)&&t.done).length;const monthStudy=state.study.filter(s=>s.date.startsWith(month)).reduce((n,s)=>n+s.minutes,0);const dayBars=last7.map(day=>({day:day.slice(8),v:(state.habits[day]||[]).length}));$('#analytics').innerHTML=`<article class="analytics-card"><span>Habits completed · last 7 days</span><strong>${weeklyHabit}</strong><div class="bars">${dayBars.map(x=>`<i style="height:${Math.max(4,x.v/12*100)}%" title="${x.v} habits"></i>`).join('')}</div><div class="bars">${dayBars.map(x=>`<em>${x.day}</em>`).join('')}</div></article><article class="analytics-card"><span>Tasks completed · last 7 days</span><strong>${weeklyTasks}</strong><small class="muted">Across your dated task list</small></article><article class="analytics-card"><span>Study time · this month</span><strong>${(monthStudy/60).toFixed(1)}h</strong><small class="muted">Logged study sessions</small></article><article class="analytics-card"><span>Expenses · this month</span><strong>₹${ex.reduce((a,b)=>a+b.amount,0).toLocaleString('en-IN')}</strong><small class="muted">Recorded spending</small></article>`;$('#expenseList').innerHTML=ex.sort((a,b)=>b.date.localeCompare(a.date)).map(e=>`<div class="task-row"><div class="task-copy"><b>${esc(e.title)}</b><small>${esc(e.category)} · ${e.date}</small></div><strong>₹${e.amount.toLocaleString('en-IN')}</strong><button class="delete" data-delete-expense="${e.id}">×</button></div>`).join('')||'<p class="muted">No expenses logged this month.</p>';
const j=state.journals[d]||{};$('#mood').value=j.mood||'Neutral';$('#energy').value=j.energy||5;$('#energyValue').textContent=($('#energy').value)+'/10';$('#dailyNote').value=j.note||'';$('#wentWell').value=j.wentWell||'';$('#improve').value=j.improve||'';$('#tomorrow').value=j.tomorrow||'';
}
function taskHTML(t){return `<div class="task-row ${t.done?'done':''}"><input type="checkbox" data-task="${t.id}" ${t.done?'checked':''}><div class="task-copy"><b>${esc(t.title)}</b><small>${esc(t.area)} · ${t.date}</small></div><span class="tag">${esc(t.priority)}</span><button class="delete" data-delete-task="${t.id}">×</button></div>`}
function switchTab(tab){$$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));$$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+tab));window.scrollTo({top:0,behavior:'smooth'})}
$$('.tab').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));$$('[data-jump]').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.jump)));
$('#taskForm').addEventListener('submit',e=>{e.preventDefault();state.tasks.push({id:crypto.randomUUID(),title:$('#taskName').value.trim(),area:$('#taskArea').value,priority:$('#taskPriority').value,date:$('#taskDate').value||today(),done:false});e.target.reset();
// Timer studio: persisted against wall-clock time so refreshes do not reset a running timer.
const TIMER_KEY=KEY+':timer-v1';
let timerState=null, timerTick=null;
try{timerState=JSON.parse(localStorage.getItem(TIMER_KEY)||'null')}catch{timerState=null}
function timerSave(){localStorage.setItem(TIMER_KEY,JSON.stringify(timerState))}
function timerFmt(seconds){const s=Math.max(0,Math.ceil(seconds));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function timerModeLabel(mode){return mode==='study'?'Study session':mode==='exercise'?'Exercise session':'Routine countdown'}
function timerRender(){
  const display=$('#timerDisplay');if(!display)return;
  const remaining=timerState?(timerState.status==='running'?Math.max(0,(timerState.endsAt-Date.now())/1000):timerState.remainingSeconds):(+$('#timerMinutes').value||50)*60;
  display.textContent=timerFmt(remaining);
  $('#timerStatus').textContent=timerState?(timerState.status==='running'?`${timerModeLabel(timerState.mode)} · ${timerState.label}`:timerState.status==='paused'?'Paused · '+timerModeLabel(timerState.mode):timerState.status==='completed'?'Completed · '+timerModeLabel(timerState.mode):'Ready'):'Choose a mode and start when ready.';
  $('#timerStart').textContent=timerState&&timerState.status==='paused'?'Resume timer':'Start timer';
  $('#timerPause').disabled=!(timerState&&timerState.status==='running');
  if(timerState&&timerState.status==='running')$('#timerMinutes').value=timerState.totalSeconds/60;
}
function nativeCall(name,...args){try{if(window.NikhilNative&&typeof window.NikhilNative[name]==='function')return window.NikhilNative[name](...args)}catch(e){}return null}
function timerComplete(){
  if(!timerState||timerState.status!=='running')return;
  const completed={...timerState};timerState.status='completed';timerState.remainingSeconds=0;timerSave();
  nativeCall('cancelTimerEnd');
  if(completed.mode==='study'){
    state.study.push({id:crypto.randomUUID(),subject:completed.label||'Focused study',minutes:Math.round(completed.totalSeconds/60),date:today()});
    save();
  }else if(completed.mode==='exercise'){
    const wb=state.wellbeing[today()]||{water:0,exercise:0,sleep:7};
    wb.exercise=(wb.exercise||0)+Math.round(completed.totalSeconds/60);state.wellbeing[today()]=wb;save();
  }
  try{if(Notification.permission==='granted'&&!window.NikhilNative)new Notification('NIKHIL. Timer complete',{body:completed.label+' · '+timerModeLabel(completed.mode)})}catch(e){}
  toast('Timer complete: '+completed.label);timerRender();
}
function timerUpdate(){
  if(!timerState||timerState.status!=='running')return;
  const left=(timerState.endsAt-Date.now())/1000;
  if(left<=0){timerComplete();return}
  timerRender();
}
function timerStart(){
  if(timerState&&timerState.status==='paused'){
    timerState.status='running';timerState.endsAt=Date.now()+timerState.remainingSeconds*1000;timerSave();
  }else{
    const total=Math.max(1,Math.min(240,+$('#timerMinutes').value||50))*60;
    timerState={status:'running',mode:$('#timerMode').value,label:$('#timerLabel').value.trim()||timerModeLabel($('#timerMode').value),totalSeconds:total,remainingSeconds:total,endsAt:Date.now()+total*1000};
    timerSave();
  }
  const minutes=Math.max(1,Math.ceil((timerState.endsAt-Date.now())/60000));
  const nativeResult=nativeCall('scheduleTimerEnd',minutes,timerState.label);
  if(nativeResult===null&&'Notification'in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
  if(timerTick)clearInterval(timerTick);timerTick=setInterval(timerUpdate,500);timerRender();
}
function timerPause(){
  if(!timerState||timerState.status!=='running')return;
  timerState.remainingSeconds=Math.max(0,Math.ceil((timerState.endsAt-Date.now())/1000));timerState.status='paused';timerSave();nativeCall('cancelTimerEnd');if(timerTick)clearInterval(timerTick);timerRender();
}
function timerReset(){
  nativeCall('cancelTimerEnd');if(timerTick)clearInterval(timerTick);timerState=null;localStorage.removeItem(TIMER_KEY);timerRender();
}
$('#timerStart').addEventListener('click',timerStart);
$('#timerPause').addEventListener('click',timerPause);
$('#timerReset').addEventListener('click',timerReset);
$('#timerExactPermission').addEventListener('click',()=>{const r=nativeCall('openExactAlarmSettings');if(r===null)toast('Precise alerts are available in the Android companion app')});
$('#timerMinutes').addEventListener('change',()=>{if(!timerState)timerRender()});
$('#timerMode').addEventListener('change',()=>{if(!timerState){const mode=$('#timerMode').value;$('#timerLabel').value=mode==='study'?'History Honours':mode==='exercise'?'Exercise':'Next routine block';$('#timerMinutes').value=mode==='study'?50:mode==='exercise'?30:30;timerRender()}});
if(timerState&&timerState.status==='running'){timerTick=setInterval(timerUpdate,500);timerUpdate()}else timerRender();

// Android Digital Wellbeing bridge. Usage data stays on-device and is requested only on demand.
function renderUsage(payload){
  const host=$('#usageSummary');if(!host)return;
  if(!payload||!payload.permission){host.innerHTML='<p class="muted">Usage access is not enabled. Tap “Grant usage access”, enable NIKHIL. in Android Settings, then refresh.</p>';return}
  const apps=(payload.apps||[]).filter(a=>a.totalTimeMs>0).sort((a,b)=>b.totalTimeMs-a.totalTimeMs);
  const total=payload.totalTimeMs||apps.reduce((n,a)=>n+a.totalTimeMs,0);
  const fmt=ms=>{const m=Math.round(ms/60000);return Math.floor(m/60)+'h '+(m%60)+'m'};
  host.innerHTML=`<div class="usage-total"><span>Screen time today</span><strong>${fmt(total)}</strong></div><div class="usage-list">${apps.slice(0,12).map(a=>`<div class="usage-row"><span>${esc(a.label||a.packageName)}</span><b>${fmt(a.totalTimeMs)}</b></div>`).join('')||'<p class="muted">No app usage has been reported yet today.</p>'}</div><small class="muted">Updated ${new Date().toLocaleTimeString()} · Stored and processed on this device.</small>`;
}
function refreshUsage(){
  $('#usageConnection').textContent=window.NikhilNative?'Android companion connected':'Companion not connected';
  const raw=nativeCall('getTodayUsageStatsJson');
  if(raw===null){$('#usageSummary').innerHTML='<p class="muted">This feature requires the NIKHIL Android companion app. Open this journal inside the companion, grant Usage Access, then refresh.</p>';return}
  try{renderUsage(JSON.parse(raw))}catch(e){$('#usageSummary').innerHTML='<p class="muted">Could not read usage data. Check Android Usage Access permission and try again.</p>'}
}
$('#usageRefresh').addEventListener('click',refreshUsage);
$('#usagePermission').addEventListener('click',()=>{const r=nativeCall('openUsageAccessSettings');if(r===null)toast('Open the Android companion app to grant Usage Access')});
if(window.NikhilNative){$('#nativeTimerStatus').textContent='Android companion connected';$('#usageConnection').textContent='Android companion connected'}

$('#taskDate').value=today();save();toast('Task added')});
$('#classForm').addEventListener('submit',e=>{e.preventDefault();state.classes.push({id:crypto.randomUUID(),title:$('#classTitle').value,start:$('#classStart').value,end:$('#classEnd').value,date:$('#classDate').value});e.target.reset();$('#classDate').value=$('#selectedDate').value;save();toast('College block added')});
let editingRoutineId=null;
function resetRoutineForm(){editingRoutineId=null;$('#routineForm').reset();$('#routineRepeat').value='daily';$('#routineDate').value=today();$('#routineDateWrap').classList.add('hidden');$('#routineSave').textContent='Add routine block';$('#routineCancel').classList.add('hidden');$('#routineDynamic').checked=false}
$('#routineRepeat').addEventListener('change',()=>$('#routineDateWrap').classList.toggle('hidden',$('#routineRepeat').value!=='once'));
$('#routineForm').addEventListener('submit',e=>{e.preventDefault();const item={id:editingRoutineId||crypto.randomUUID(),title:$('#routineTitle').value.trim(),description:$('#routineDescription').value.trim(),start:$('#routineStart').value,end:$('#routineEnd').value,repeat:$('#routineRepeat').value,date:$('#routineRepeat').value==='once'?$('#routineDate').value:'',dynamicCollege:$('#routineDynamic').checked};if(item.end<item.start){toast('End time must be after start time');return}if(item.repeat==='once'&&!item.date){toast('Choose a date for this one-time block');return}if(editingRoutineId)state.routineBlocks=state.routineBlocks.map(x=>x.id===editingRoutineId?item:x);else state.routineBlocks.push(item);resetRoutineForm();save();toast(editingRoutineId?'Routine updated':'Routine block added')});
$('#routineCancel').addEventListener('click',resetRoutineForm);
$('#studyForm').addEventListener('submit',e=>{e.preventDefault();state.study.push({id:crypto.randomUUID(),subject:$('#studySubject').value,minutes:+$('#studyMinutes').value,date:$('#studyDate').value||today()});save();toast('Study session logged')});
$('#expenseForm').addEventListener('submit',e=>{e.preventDefault();state.expenses.push({id:crypto.randomUUID(),title:$('#expenseTitle').value,amount:+$('#expenseAmount').value,category:$('#expenseCategory').value,date:$('#expenseDate').value||today()});e.target.reset();$('#expenseDate').value=today();save();toast('Expense recorded')});
$('#selectedDate').addEventListener('change',render);$('#energy').addEventListener('input',()=>$('#energyValue').textContent=$('#energy').value+'/10');
$('#mood').addEventListener('change',saveJournal);$('#energy').addEventListener('change',saveJournal);$('#dailyNote').addEventListener('change',saveJournal);function saveJournal(){const d=today();state.journals[d]={...(state.journals[d]||{}),mood:$('#mood').value,energy:+$('#energy').value,note:$('#dailyNote').value};localStorage.setItem(KEY,JSON.stringify(state))}
$('#saveReview').addEventListener('click',()=>{const d=today();state.journals[d]={...(state.journals[d]||{}),wentWell:$('#wentWell').value,improve:$('#improve').value,tomorrow:$('#tomorrow').value};save();toast('Reflection saved')});
$('#saveWellbeing').addEventListener('click',()=>{state.wellbeing[today()]={water:+$('#water').value,exercise:+$('#exercise').value,sleep:+$('#sleepHours').value};save();toast('Wellbeing saved')});
$('#exportBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='nikhil-growth-journal-backup-'+today()+'.json';a.click();URL.revokeObjectURL(a.href);toast('Backup exported')});
$('#importFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const incoming=JSON.parse(await f.text());if(!incoming||typeof incoming!=='object'||!Array.isArray(incoming.tasks))throw Error();state={...defaultState(),...incoming};save();toast('Backup imported')}catch{toast('That backup file is not valid')}e.target.value=''});
$('#resetBtn').addEventListener('click',()=>{if(confirm('This permanently clears all data stored by this app on this browser. Export a backup first. Continue?')){state=defaultState();save();toast('App data reset')}});
$('#installBtn').addEventListener('click',async()=>{if(window.installPrompt){window.installPrompt.prompt();await window.installPrompt.userChoice;window.installPrompt=null;$('#installBtn').classList.add('hidden')}});
let installPrompt=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.installPrompt=e;$('#installBtn').classList.remove('hidden')});
document.addEventListener('change',e=>{if(e.target.matches('[data-task]')){const t=state.tasks.find(x=>x.id===e.target.dataset.task);if(t)t.done=e.target.checked;save()}if(e.target.matches('[data-habit]')){const d=today();state.habits[d]=state.habits[d]||[];const name=e.target.dataset.habit;if(e.target.checked&&!state.habits[d].includes(name))state.habits[d].push(name);if(!e.target.checked)state.habits[d]=state.habits[d].filter(x=>x!==name);save()}});
document.addEventListener('click',e=>{const edit=e.target.closest('[data-edit-routine]');if(edit){const x=state.routineBlocks.find(r=>r.id===edit.dataset.editRoutine);if(!x)return;editingRoutineId=x.id;$('#routineTitle').value=x.title;$('#routineDescription').value=x.description||'';$('#routineStart').value=x.start;$('#routineEnd').value=x.end;$('#routineRepeat').value=x.repeat||'daily';$('#routineDate').value=x.date||today();$('#routineDateWrap').classList.toggle('hidden',x.repeat!=='once');$('#routineDynamic').checked=!!x.dynamicCollege;$('#routineSave').textContent='Save changes';$('#routineCancel').classList.remove('hidden');switchTab('planner');$('#routineForm').scrollIntoView({behavior:'smooth',block:'center'});return}const b=e.target.closest('[data-delete-task],[data-delete-class],[data-delete-study],[data-delete-expense],[data-delete-routine]');if(!b)return;if(b.dataset.deleteRoutine){state.routineBlocks=state.routineBlocks.filter(x=>x.id!==b.dataset.deleteRoutine);save();toast('Routine block removed');return;}if(b.dataset.deleteTask)state.tasks=state.tasks.filter(x=>x.id!==b.dataset.deleteTask);if(b.dataset.deleteClass)state.classes=state.classes.filter(x=>x.id!==b.dataset.deleteClass);if(b.dataset.deleteStudy)state.study=state.study.filter(x=>x.id!==b.dataset.deleteStudy);if(b.dataset.deleteExpense)state.expenses=state.expenses.filter(x=>x.id!==b.dataset.deleteExpense);save();toast('Item removed')});
$$('.filter').forEach(b=>b.addEventListener('click',()=>{activeFilter=b.dataset.filter;$$('.filter').forEach(x=>x.classList.toggle('active',x===b));render()}));

// Timer studio: persisted against wall-clock time so refreshes do not reset a running timer.
const TIMER_KEY=KEY+':timer-v1';
let timerState=null, timerTick=null;
try{timerState=JSON.parse(localStorage.getItem(TIMER_KEY)||'null')}catch{timerState=null}
function timerSave(){localStorage.setItem(TIMER_KEY,JSON.stringify(timerState))}
function timerFmt(seconds){const s=Math.max(0,Math.ceil(seconds));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function timerModeLabel(mode){return mode==='study'?'Study session':mode==='exercise'?'Exercise session':'Routine countdown'}
function timerRender(){
  const display=$('#timerDisplay');if(!display)return;
  const remaining=timerState?(timerState.status==='running'?Math.max(0,(timerState.endsAt-Date.now())/1000):timerState.remainingSeconds):(+$('#timerMinutes').value||50)*60;
  display.textContent=timerFmt(remaining);
  $('#timerStatus').textContent=timerState?(timerState.status==='running'?`${timerModeLabel(timerState.mode)} · ${timerState.label}`:timerState.status==='paused'?'Paused · '+timerModeLabel(timerState.mode):timerState.status==='completed'?'Completed · '+timerModeLabel(timerState.mode):'Ready'):'Choose a mode and start when ready.';
  $('#timerStart').textContent=timerState&&timerState.status==='paused'?'Resume timer':'Start timer';
  $('#timerPause').disabled=!(timerState&&timerState.status==='running');
  if(timerState&&timerState.status==='running')$('#timerMinutes').value=timerState.totalSeconds/60;
}
function nativeCall(name,...args){try{if(window.NikhilNative&&typeof window.NikhilNative[name]==='function')return window.NikhilNative[name](...args)}catch(e){}return null}
function timerComplete(){
  if(!timerState||timerState.status!=='running')return;
  const completed={...timerState};timerState.status='completed';timerState.remainingSeconds=0;timerSave();
  nativeCall('cancelTimerEnd');
  if(completed.mode==='study'){
    state.study.push({id:crypto.randomUUID(),subject:completed.label||'Focused study',minutes:Math.round(completed.totalSeconds/60),date:today()});
    save();
  }else if(completed.mode==='exercise'){
    const wb=state.wellbeing[today()]||{water:0,exercise:0,sleep:7};
    wb.exercise=(wb.exercise||0)+Math.round(completed.totalSeconds/60);state.wellbeing[today()]=wb;save();
  }
  try{if(Notification.permission==='granted'&&!window.NikhilNative)new Notification('NIKHIL. Timer complete',{body:completed.label+' · '+timerModeLabel(completed.mode)})}catch(e){}
  toast('Timer complete: '+completed.label);timerRender();
}
function timerUpdate(){
  if(!timerState||timerState.status!=='running')return;
  const left=(timerState.endsAt-Date.now())/1000;
  if(left<=0){timerComplete();return}
  timerRender();
}
function timerStart(){
  if(timerState&&timerState.status==='paused'){
    timerState.status='running';timerState.endsAt=Date.now()+timerState.remainingSeconds*1000;timerSave();
  }else{
    const total=Math.max(1,Math.min(240,+$('#timerMinutes').value||50))*60;
    timerState={status:'running',mode:$('#timerMode').value,label:$('#timerLabel').value.trim()||timerModeLabel($('#timerMode').value),totalSeconds:total,remainingSeconds:total,endsAt:Date.now()+total*1000};
    timerSave();
  }
  const minutes=Math.max(1,Math.ceil((timerState.endsAt-Date.now())/60000));
  const nativeResult=nativeCall('scheduleTimerEnd',minutes,timerState.label);
  if(nativeResult===null&&'Notification'in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
  if(timerTick)clearInterval(timerTick);timerTick=setInterval(timerUpdate,500);timerRender();
}
function timerPause(){
  if(!timerState||timerState.status!=='running')return;
  timerState.remainingSeconds=Math.max(0,Math.ceil((timerState.endsAt-Date.now())/1000));timerState.status='paused';timerSave();nativeCall('cancelTimerEnd');if(timerTick)clearInterval(timerTick);timerRender();
}
function timerReset(){
  nativeCall('cancelTimerEnd');if(timerTick)clearInterval(timerTick);timerState=null;localStorage.removeItem(TIMER_KEY);timerRender();
}
$('#timerStart').addEventListener('click',timerStart);
$('#timerPause').addEventListener('click',timerPause);
$('#timerReset').addEventListener('click',timerReset);
$('#timerExactPermission').addEventListener('click',()=>{const r=nativeCall('openExactAlarmSettings');if(r===null)toast('Precise alerts are available in the Android companion app')});
$('#timerMinutes').addEventListener('change',()=>{if(!timerState)timerRender()});
$('#timerMode').addEventListener('change',()=>{if(!timerState){const mode=$('#timerMode').value;$('#timerLabel').value=mode==='study'?'History Honours':mode==='exercise'?'Exercise':'Next routine block';$('#timerMinutes').value=mode==='study'?50:mode==='exercise'?30:30;timerRender()}});
if(timerState&&timerState.status==='running'){timerTick=setInterval(timerUpdate,500);timerUpdate()}else timerRender();

// Android Digital Wellbeing bridge. Usage data stays on-device and is requested only on demand.
function renderUsage(payload){
  const host=$('#usageSummary');if(!host)return;
  if(!payload||!payload.permission){host.innerHTML='<p class="muted">Usage access is not enabled. Tap “Grant usage access”, enable NIKHIL. in Android Settings, then refresh.</p>';return}
  const apps=(payload.apps||[]).filter(a=>a.totalTimeMs>0).sort((a,b)=>b.totalTimeMs-a.totalTimeMs);
  const total=payload.totalTimeMs||apps.reduce((n,a)=>n+a.totalTimeMs,0);
  const fmt=ms=>{const m=Math.round(ms/60000);return Math.floor(m/60)+'h '+(m%60)+'m'};
  host.innerHTML=`<div class="usage-total"><span>Screen time today</span><strong>${fmt(total)}</strong></div><div class="usage-list">${apps.slice(0,12).map(a=>`<div class="usage-row"><span>${esc(a.label||a.packageName)}</span><b>${fmt(a.totalTimeMs)}</b></div>`).join('')||'<p class="muted">No app usage has been reported yet today.</p>'}</div><small class="muted">Updated ${new Date().toLocaleTimeString()} · Stored and processed on this device.</small>`;
}
function refreshUsage(){
  $('#usageConnection').textContent=window.NikhilNative?'Android companion connected':'Companion not connected';
  const raw=nativeCall('getTodayUsageStatsJson');
  if(raw===null){$('#usageSummary').innerHTML='<p class="muted">This feature requires the NIKHIL Android companion app. Open this journal inside the companion, grant Usage Access, then refresh.</p>';return}
  try{renderUsage(JSON.parse(raw))}catch(e){$('#usageSummary').innerHTML='<p class="muted">Could not read usage data. Check Android Usage Access permission and try again.</p>'}
}
$('#usageRefresh').addEventListener('click',refreshUsage);
$('#usagePermission').addEventListener('click',()=>{const r=nativeCall('openUsageAccessSettings');if(r===null)toast('Open the Android companion app to grant Usage Access')});
if(window.NikhilNative){$('#nativeTimerStatus').textContent='Android companion connected';$('#usageConnection').textContent='Android companion connected'}

$('#taskDate').value=today();$('#classDate').value=today();$('#studyDate').value=today();$('#expenseDate').value=today();$('#selectedDate').value=today();render();if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
