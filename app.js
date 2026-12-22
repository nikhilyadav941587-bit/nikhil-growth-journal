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
const defaultState=()=>({tasks:[],habits:{},classes:[],study:[],expenses:[],wellbeing:{},journals:{},routineBlocks:defaultRoutine(),settings:{wake:'07:00',sleep:'23:00'},academicEvents:[],academicDocuments:[]});
let state=load();let activeFilter='all';
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');return {...defaultState(),...saved,routineBlocks:Array.isArray(saved.routineBlocks)?saved.routineBlocks:defaultRoutine(),academicEvents:Array.isArray(saved.academicEvents)?saved.academicEvents:[],academicDocuments:Array.isArray(saved.academicDocuments)?saved.academicDocuments:[]}}catch{return defaultState()}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1900)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const habits=[['Academics','History Honours study','Focused study, revision or coursework'],['Academics','College attendance / coursework','Attend classes or complete assignments'],['UPSC','UPSC foundation','Conceptual preparation, not resource collecting'],['UPSC','Current affairs','Read and analyse important developments'],['Intellectual','Independent reading','History, political theory or non-fiction'],['Intellectual','Critical thinking','Write an argument or question an assumption'],['Intellectual','Communication practice','Speaking, debating or explaining aloud'],['Physical','Exercise / walking','At least 30 minutes of movement'],['Physical','Nutrition and hydration','Eat adequately and hydrate'],['Emotional','Emotional check-in','Name feelings, triggers and needs'],['Emotional','Personal time','Phone-free time and healthy boundaries'],['Creative','Creative expression','Poetry, Dafan Raj or script development']];

function dateTasks(d){return state.tasks.filter(t=>t.date===d)}
function render(){const d=today(),ts=dateTasks(d),done=ts.filter(t=>t.done).length;const habitDone=(state.habits[d]||[]).length;const pct=Math.round((done+habitDone)/(ts.length+habits.length)*100)||0;$('#progressPct').textContent=pct+'%';$('#progressCount').textContent=`${done+habitDone} of ${ts.length+habits.length} tasks & habits complete` ;$('#progressBar').style.width=pct+'%';$('#dateLine').textContent=dateFmt(d);$('#todayLabel').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long'}).toUpperCase();const hour=new Date().getHours();$('#greeting').textContent=hour<12?'Build yourself.':hour<17?'Keep your direction.':'Finish with intention.';
const weekday=new Date(d+'T12:00:00').getDay();
const blocks=(state.routineBlocks||[]).filter(x=>x.repeat==='daily'||(x.repeat==='weekdays'&&weekday>=1&&weekday<=5)||(x.repeat==='weekends'&&(weekday===0||weekday===6))||(x.repeat==='once'&&x.date===d));
const academicForDay=(state.academicEvents||[]).filter(e=>e.type==='class'&&((e.repeat==='weekly'&&new Date(d+'T12:00:00').getDay()===Number(e.weekday)&&d>=e.date)||(e.repeat!=='weekly'&&e.date===d))).map(e=>({id:e.id,title:e.title,start:e.start||'09:00',end:e.end||'10:00',date:d,venue:e.venue,academic:true}));
const dayClasses=state.classes.filter(c=>c.date===d).concat(academicForDay).sort((a,b)=>a.start.localeCompare(b.start));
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
$('#taskTotal').textContent=`${done}/${ts.length}`;$('#studyTotal').textContent=(state.study.filter(s=>s.date===d).reduce((a,b)=>a+b.minutes,0)/60).toFixed(1)+'h';const wb=state.wellbeing[d]||{};const journal=state.journals[d]||{};
$('#wellMood').textContent=journal.mood||'Not logged';
$('#wellSleep').textContent=wb.sleep?`${wb.sleep}h`:'Not logged';
$('#wellEnergy').textContent=journal.energy?`${journal.energy}/10`:'Not logged';
$('#wellFocus').textContent=pct+'%';
$('#moveTotal').textContent=(wb.exercise||0)+' min';$('#water').value=wb.water||0;$('#exercise').value=wb.exercise||0;$('#sleepHours').value=wb.sleep||7;
const groups=[...new Set(habits.map(h=>h[0]))];$('#habitList').innerHTML=groups.map(g=>`<div class="habit-group"><h3>${g}</h3>${habits.filter(h=>h[0]===g).map(h=>`<label class="habit-row"><input type="checkbox" data-habit="${esc(h[1])}" ${(state.habits[d]||[]).includes(h[1])?'checked':''}><span>${esc(h[1])}<small>${esc(h[2])}</small></span></label>`).join('')}</div>`).join('');
const selected=$('#selectedDate').value||d;$('#selectedDate').value=selected;$('#daySummary').textContent=`${dateFmt(selected)} · ${dateTasks(selected).filter(t=>t.done).length}/${dateTasks(selected).length} tasks complete · ${(state.habits[selected]||[]).length}/${habits.length} habits complete`;
$('#classList').innerHTML=state.classes.filter(c=>c.date===selected).map(c=>`<div class="task-row"><div class="task-copy"><b>${esc(c.title)}</b><small>${c.start}–${c.end}</small></div><button class="delete" data-delete-class="${c.id}">×</button></div>`).join('')||'<p class="muted">No college blocks for this date.</p>';
$('#studyLog').innerHTML=state.study.filter(s=>s.date===selected).map(s=>`<div class="task-row"><div class="task-copy"><b>${esc(s.subject)}</b><small>${s.minutes} minutes</small></div><button class="delete" data-delete-study="${s.id}">×</button></div>`).join('')||'<p class="muted">No study sessions logged for this date.</p>';
const goals=[['Academic excellence','History Honours at Ramjas, strong historical understanding and scholarship.','graduation-cap'],['UPSC CSE 2030','Build foundations progressively alongside college.','landmark'],['Political understanding','Political theory, constitutional knowledge and future postgraduate study at JNU.','scale'],['Physical development','Strength, fitness, nutrition and sustainable sleep.','dumbbell'],['Emotional independence','Boundaries, self-respect, inner stability and balanced relationships.','heart'],['Creative identity','Poetry, Dafan Raj, SiyasataurSoch and ChandAurShayari.','feather']];$('#goalGrid').innerHTML=goals.map(g=>`<article class="goal-card"><div class="eyebrow">LIFE PILLAR</div><h3>${g[0]}</h3><p>${g[1]}</p><span class="goal-status">LONG-TERM DIRECTION</span></article>`).join('');
const month=d.slice(0,7),ex=state.expenses.filter(e=>e.date.startsWith(month));$('#monthSpend').textContent='₹'+ex.reduce((a,b)=>a+b.amount,0).toLocaleString('en-IN');
const last7=Array.from({length:7},(_,i)=>{const x=new Date();x.setDate(x.getDate()-6+i);return x.toLocaleDateString('en-CA')});const weeklyHabit=last7.reduce((n,day)=>n+(state.habits[day]||[]).length,0);const weeklyTasks=state.tasks.filter(t=>last7.includes(t.date)&&t.done).length;const monthStudy=state.study.filter(s=>s.date.startsWith(month)).reduce((n,s)=>n+s.minutes,0);const dayBars=last7.map(day=>({day:day.slice(8),v:(state.habits[day]||[]).length}));$('#analytics').innerHTML=`<article class="analytics-card"><span>Habits completed · last 7 days</span><strong>${weeklyHabit}</strong><div class="bars">${dayBars.map(x=>`<i style="height:${Math.max(4,x.v/12*100)}%" title="${x.v} habits"></i>`).join('')}</div><div class="bars">${dayBars.map(x=>`<em>${x.day}</em>`).join('')}</div></article><article class="analytics-card"><span>Tasks completed · last 7 days</span><strong>${weeklyTasks}</strong><small class="muted">Across your dated task list</small></article><article class="analytics-card"><span>Study time · this month</span><strong>${(monthStudy/60).toFixed(1)}h</strong><small class="muted">Logged study sessions</small></article><article class="analytics-card"><span>Expenses · this month</span><strong>₹${ex.reduce((a,b)=>a+b.amount,0).toLocaleString('en-IN')}</strong><small class="muted">Recorded spending</small></article>`;$('#expenseList').innerHTML=ex.sort((a,b)=>b.date.localeCompare(a.date)).map(e=>`<div class="task-row"><div class="task-copy"><b>${esc(e.title)}</b><small>${esc(e.category)} · ${e.date}</small></div><strong>₹${e.amount.toLocaleString('en-IN')}</strong><button class="delete" data-delete-expense="${e.id}">×</button></div>`).join('')||'<p class="muted">No expenses logged this month.</p>';
const j=state.journals[d]||{};$('#mood').value=j.mood||'Neutral';$('#energy').value=j.energy||5;$('#energyValue').textContent=($('#energy').value)+'/10';$('#dailyNote').value=j.note||'';$('#wentWell').value=j.wentWell||'';$('#improve').value=j.improve||'';$('#tomorrow').value=j.tomorrow||'';
renderAcademic();
}
function taskHTML(t){return `<div class="task-row ${t.done?'done':''}"><input type="checkbox" data-task="${t.id}" ${t.done?'checked':''}><div class="task-copy"><b>${esc(t.title)}</b><small>${esc(t.area)} · ${t.date}</small></div><span class="tag">${esc(t.priority)}</span><button class="delete" data-delete-task="${t.id}">×</button></div>`}
function switchTab(tab){$$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));$$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+tab));window.scrollTo({top:0,behavior:'smooth'})}
// Delegated navigation handler: works for both the main tab row and quick-action cards.
document.addEventListener('click',e=>{
  const tabButton=e.target.closest('.tab[data-tab], .quick-action[data-tab], [data-jump]');
  if(tabButton){
    e.preventDefault();
    const target=tabButton.dataset.tab||tabButton.dataset.jump;
    if(target) switchTab(target);
    return;
  }
  const wellbeingButton=e.target.closest('[data-wellbeing-jump]');
  if(wellbeingButton){
    e.preventDefault();
    switchTab('growth');
    setTimeout(()=>$('#wellbeingSection')?.scrollIntoView({behavior:'smooth',block:'start'}),120);
  }
});
$('#taskForm').addEventListener('submit',e=>{e.preventDefault();state.tasks.push({id:crypto.randomUUID(),title:$('#taskName').value.trim(),area:$('#taskArea').value,priority:$('#taskPriority').value,date:$('#taskDate').value||today(),done:false});e.target.reset();

// Academic Command Centre. Documents are parsed on-device where possible; user reviews every candidate.
const dayNames=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function escAcademic(v){return esc(v==null?'':String(v))}
function renderAcademic(){
  if(!$('#academicEvents'))return;
  const events=(state.academicEvents||[]).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.start||'').localeCompare(b.start||''));
  $('#academicEvents').innerHTML=events.map(e=>`<div class="task-row"><div class="task-copy"><b>${escAcademic(e.title)}</b><small>${escAcademic(e.type)} · ${escAcademic(e.date)} ${e.start?'· '+escAcademic(e.start):''}${e.end?'–'+escAcademic(e.end):''}${e.repeat==='weekly'?' · Weekly':''}${e.venue?' · '+escAcademic(e.venue):''}</small>${e.notes?`<small>${escAcademic(e.notes.slice(0,180))}</small>`:''}</div><button class="delete" data-delete-academic="${e.id}">×</button></div>`).join('')||'<p class="muted">No confirmed academic events yet. Upload a document or add an event manually.</p>';
  const d=today(), todays=events.filter(e=>(e.repeat==='weekly'&&new Date(d+'T12:00:00').getDay()===Number(e.weekday)&&d>=e.date)||(e.repeat!=='weekly'&&e.date===d));
  $('#academicToday').innerHTML=todays.map(e=>`<div class="task-row"><div class="task-copy"><b>${escAcademic(e.title)}</b><small>${escAcademic(e.type)} · ${e.start||'Time not set'}${e.end?'–'+e.end:''}</small></div></div>`).join('')||'<p class="muted">No academic events recorded for today.</p>';
  const upcoming=events.filter(e=>e.type==='exam'&&e.date>=d).sort((a,b)=>a.date.localeCompare(b.date))[0];
  $('#examPlanSummary').textContent=upcoming?`Next exam: ${upcoming.title} on ${upcoming.date}. Preparation tasks can be generated from its date and syllabus notes.`:'Add an examination to generate a preparation plan.';
}
function addAcademicEvent(item){
  const e={id:crypto.randomUUID(),type:item.type||'other',title:(item.title||'').trim(),date:item.date||today(),start:item.start||'',end:item.end||'',venue:item.venue||'',repeat:item.repeat||'once',weekday:item.weekday??'1',notes:item.notes||'',source:item.source||'manual'};
  if(!e.title||!e.date)return false;
  state.academicEvents.push(e);return true;
}
$('#academicEventForm').addEventListener('submit',e=>{
  e.preventDefault();
  const ok=addAcademicEvent({type:$('#academicType').value,title:$('#academicTitle').value,date:$('#academicDate').value,start:$('#academicStart').value,end:$('#academicEnd').value,venue:$('#academicVenue').value,repeat:$('#academicRepeat').value,weekday:$('#academicWeekday').value,notes:$('#academicNotes').value});
  if(!ok){toast('Enter an event title and date');return}
  const added=state.academicEvents[state.academicEvents.length-1];
  if(added.type==='assignment'){
    const key=`assignment:${added.id}`;
    if(!state.tasks.some(t=>t.sourceKey===key))state.tasks.push({id:crypto.randomUUID(),title:`Submit: ${added.title}`,area:'Academics',priority:'High',date:added.date,done:false,sourceKey:key});
  }
  e.target.reset();$('#academicDate').value=today();save();if(added.type==='exam')generateExamTasks();toast('Academic event added');
});
$('#academicFiles').addEventListener('change',async e=>{
  const files=[...e.target.files];if(!files.length)return;
  const status=$('#academicUploadStatus'),out=$('#academicExtracted');out.innerHTML='';
  for(const file of files){
    status.textContent=`Reading ${file.name}…`;
    try{
      const text=await extractAcademicFile(file);
      const doc={id:crypto.randomUUID(),name:file.name,type:file.type||file.name.split('.').pop(),uploadedAt:new Date().toISOString(),text:text.slice(0,60000)};
      state.academicDocuments.push(doc);
      const preview=text.slice(0,5000);
      const card=document.createElement('article');card.className='academic-document';
      const heading=document.createElement('b');heading.textContent=file.name;card.appendChild(heading);
      const info=document.createElement('p');info.className='muted';info.textContent=`Extracted ${text.length} characters. Review the text below, then add each confirmed class, exam or deadline using the form.`;card.appendChild(info);
      const pre=document.createElement('pre');pre.className='academic-preview';pre.textContent=preview||'No readable text found. For scanned PDFs or images, check that OCR loaded and try again.';card.appendChild(pre);
      const btn=document.createElement('button');btn.className='secondary';btn.textContent='Use document text as event notes';btn.addEventListener('click',()=>{$('#academicNotes').value=preview.slice(0,4000);$('#academicTitle').focus();});card.appendChild(btn);
      out.appendChild(card);
      const candidates=suggestAcademicCandidates(text,file.name);
      if(candidates.length){
        const review=document.createElement('div');review.className='academic-document';
        const label=document.createElement('b');label.textContent=`Suggested calendar entries (${candidates.length}) · review each before adding`;review.appendChild(label);
        candidates.slice(0,30).forEach((candidate,index)=>{
          const row=document.createElement('div');row.className='candidate-row';
          row.innerHTML=`<label>Type<select data-candidate-type="${index}"><option value="class" ${candidate.type==='class'?'selected':''}>Class</option><option value="exam" ${candidate.type==='exam'?'selected':''}>Exam</option><option value="assignment" ${candidate.type==='assignment'?'selected':''}>Assignment</option><option value="internal">Internal</option><option value="practical">Practical</option><option value="other">Other</option></select></label><label>Subject / event<input data-candidate-title="${index}" value="${escAcademic(candidate.title)}"></label><label>Date<input type="date" data-candidate-date="${index}" value="${candidate.date}"></label><label>Start<input type="time" data-candidate-start="${index}" value="${candidate.start||''}"></label><label>End<input type="time" data-candidate-end="${index}" value="${candidate.end||''}"></label>`;
          const add=document.createElement('button');add.className='secondary';add.textContent='Confirm this entry';add.addEventListener('click',()=>{
            const title=row.querySelector(`[data-candidate-title="${index}"]`).value.trim();
            const date=row.querySelector(`[data-candidate-date="${index}"]`).value;
            if(!title||!date){toast('Check the subject and date before confirming');return}
            const type=row.querySelector(`[data-candidate-type="${index}"]`).value;
            addAcademicEvent({type,title,date,start:row.querySelector(`[data-candidate-start="${index}"]`).value,end:row.querySelector(`[data-candidate-end="${index}"]`).value,source:file.name,notes:''});
            if(type==='assignment'){const ev=state.academicEvents[state.academicEvents.length-1];state.tasks.push({id:crypto.randomUUID(),title:`Submit: ${title}`,area:'Academics',priority:'High',date,done:false,sourceKey:`assignment:${ev.id}`})}
            save();if(type==='exam')generateExamTasks();row.remove();toast('Confirmed and added to academic calendar');
          });row.appendChild(add);review.appendChild(row);
        });
        out.appendChild(review);
      }
    }catch(err){const p=document.createElement('p');p.className='muted';p.textContent=`Could not read ${file.name}: ${err.message||err}`;out.appendChild(p)}
  }
  save();status.textContent=`Finished reading ${files.length} document(s). Review extracted text and manually confirm each calendar entry.`;e.target.value='';
});
function suggestAcademicCandidates(text,filename){
  const lines=text.split(/\r?\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
  const out=[],seen=new Set();
  const dateRe=/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d{2})\b|\b(20\d{2})-(\d{2})-(\d{2})\b/;
  const timeRe=/\b([01]?\d|2[0-3])[:.]([0-5]\d)\s*(AM|PM)?\b/ig;
  for(const line of lines){
    const dm=line.match(dateRe);if(!dm)continue;
    let date='';
    if(dm[4])date=`${dm[4]}-${dm[5]}-${dm[6]}`;
    else {let day=Number(dm[1]),month=Number(dm[2]),year=Number(dm[3]);if(day<=12&&month>12)[day,month]=[month,day];date=`${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`}
    const valid=new Date(date+'T12:00:00');if(Number.isNaN(valid.getTime())||valid.getFullYear()<2020)continue;
    const times=[...line.matchAll(timeRe)].map(m=>{let h=Number(m[1]),min=Number(m[2]),ap=(m[3]||'').toUpperCase();if(ap==='PM'&&h<12)h+=12;if(ap==='AM'&&h===12)h=0;return `${String(h).padStart(2,'0')}:${String(min).padStart(2,'0')}`});
    let title=line.replace(dateRe,' ').replace(timeRe,' ').replace(/[|,;:–—-]+/g,' ').trim();
    title=title.replace(/\s+/g,' ').slice(0,100)||filename.replace(/\.[^.]+$/,'');
    const lower=line.toLowerCase();
    const type=/exam|examination|paper|semester|end term|theory/i.test(lower)?'exam':/assignment|submission|submit|due date|deadline/i.test(lower)?'assignment':/lecture|class|tutorial|period|room|venue/i.test(lower)?'class':'other';
    const key=[date,times[0]||'',times[1]||'',title.toLowerCase()].join('|');
    if(!seen.has(key)){seen.add(key);out.push({date,start:times[0]||'',end:times[1]||'',title,type})}
  }
  return out;
}
async function extractAcademicFile(file){
  const ext=file.name.toLowerCase().split('.').pop();
  if(ext==='txt'||ext==='csv')return await file.text();
  const buf=await file.arrayBuffer();
  if(ext==='pdf'){
    if(!window.pdfjsLib)throw Error('PDF parser did not load. Check internet and reload.');
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:buf}).promise;let result='';
    for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i);const content=await page.getTextContent();result+=content.items.map(x=>x.str).join(' ')+'\\n'}
    if(result.trim().length<80)throw Error('This appears to be a scanned PDF. Convert pages to images or upload screenshots for OCR.');
    return result;
  }
  if(ext==='docx'){
    if(!window.mammoth)throw Error('Word parser did not load. Check internet and reload.');
    const r=await mammoth.extractRawText({arrayBuffer:buf});return r.value;
  }
  if(ext==='xlsx'||ext==='xls'){
    if(!window.XLSX)throw Error('Excel parser did not load. Check internet and reload.');
    const wb=XLSX.read(buf,{type:'array'});return wb.SheetNames.map(n=>'SHEET: '+n+'\\n'+XLSX.utils.sheet_to_csv(wb.Sheets[n])).join('\\n\\n');
  }
  if(['png','jpg','jpeg','webp'].includes(ext)){
    if(!window.Tesseract)throw Error('OCR engine did not load. Check internet and reload.');
    const result=await Tesseract.recognize(file,'eng');return result.data.text;
  }
  throw Error('Unsupported file type. Use PDF, image, XLS/XLSX, DOCX, CSV or TXT.');
}
function generateExamTasks(){
  const exams=(state.academicEvents||[]).filter(e=>e.type==='exam'&&e.date>=today());
  let made=0;
  exams.forEach(ex=>{
    const examDate=new Date(ex.date+'T12:00:00');
    const days=Math.max(1,Math.ceil((examDate-new Date(today()+'T12:00:00'))/86400000));
    const title=ex.title;
    const checkpoints=[14,7,3,1].filter(n=>days>=n);
    checkpoints.forEach(n=>{
      const d=new Date(examDate);d.setDate(d.getDate()-n);const date=d.toLocaleDateString('en-CA');
      const key=`exam:${ex.id}:${n}`;
      if(!state.tasks.some(t=>t.sourceKey===key)){
        state.tasks.push({id:crypto.randomUUID(),title:`${title}: ${n}-day revision checkpoint`,area:'Academics',priority:n<=3?'High':'Normal',date,done:false,sourceKey:key});made++;
      }
    });
    const topics=(ex.notes||'').split(/[\\n,;•]+/).map(x=>x.trim()).filter(x=>x.length>3&&x.length<100);
    if(topics.length){
      const prepDays=Math.max(1,Math.min(days-1,topics.length));
      topics.slice(0,prepDays).forEach((topic,i)=>{
        const d=new Date(today()+'T12:00:00');d.setDate(d.getDate()+i);
        const date=d.toLocaleDateString('en-CA'),key=`examtopic:${ex.id}:${i}`;
        if(!state.tasks.some(t=>t.sourceKey===key)){
          state.tasks.push({id:crypto.randomUUID(),title:`Revise ${topic} for ${title}`,area:'Academics',priority:'High',date,done:false,sourceKey:key});made++;
        }
      });
    }
  });
  save();toast(`${made} exam preparation task(s) created`);
}
$('#generateExamTasks').addEventListener('click',generateExamTasks);
document.addEventListener('click',e=>{
  const del=e.target.closest('[data-delete-academic]');
  if(del){const id=del.dataset.deleteAcademic;state.academicEvents=state.academicEvents.filter(x=>x.id!==id);state.classes=state.classes.filter(x=>x.id!==id);save();toast('Academic event removed')}
});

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
let latestUsageTotalMs=null;
function renderUsage(payload){
  const host=$('#usageSummary');if(!host)return;
  if(!payload||!payload.permission){host.innerHTML='<p class="muted">Usage access is not enabled. Tap “Grant usage access”, enable NIKHIL. in Android Settings, then refresh.</p>';return}
  const apps=(payload.apps||[]).filter(a=>a.totalTimeMs>0).sort((a,b)=>b.totalTimeMs-a.totalTimeMs);
  const total=payload.totalTimeMs||apps.reduce((n,a)=>n+a.totalTimeMs,0);latestUsageTotalMs=total;const screenChip=$('#wellScreenTime');if(screenChip)screenChip.textContent=fmt(total);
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


// Academic Command Centre. Documents are parsed on-device where possible; user reviews every candidate.
const dayNames=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function escAcademic(v){return esc(v==null?'':String(v))}
function renderAcademic(){
  if(!$('#academicEvents'))return;
  const events=(state.academicEvents||[]).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.start||'').localeCompare(b.start||''));
  $('#academicEvents').innerHTML=events.map(e=>`<div class="task-row"><div class="task-copy"><b>${escAcademic(e.title)}</b><small>${escAcademic(e.type)} · ${escAcademic(e.date)} ${e.start?'· '+escAcademic(e.start):''}${e.end?'–'+escAcademic(e.end):''}${e.repeat==='weekly'?' · Weekly':''}${e.venue?' · '+escAcademic(e.venue):''}</small>${e.notes?`<small>${escAcademic(e.notes.slice(0,180))}</small>`:''}</div><button class="delete" data-delete-academic="${e.id}">×</button></div>`).join('')||'<p class="muted">No confirmed academic events yet. Upload a document or add an event manually.</p>';
  const d=today(), todays=events.filter(e=>(e.repeat==='weekly'&&new Date(d+'T12:00:00').getDay()===Number(e.weekday)&&d>=e.date)||(e.repeat!=='weekly'&&e.date===d));
  $('#academicToday').innerHTML=todays.map(e=>`<div class="task-row"><div class="task-copy"><b>${escAcademic(e.title)}</b><small>${escAcademic(e.type)} · ${e.start||'Time not set'}${e.end?'–'+e.end:''}</small></div></div>`).join('')||'<p class="muted">No academic events recorded for today.</p>';
  const upcoming=events.filter(e=>e.type==='exam'&&e.date>=d).sort((a,b)=>a.date.localeCompare(b.date))[0];
  $('#examPlanSummary').textContent=upcoming?`Next exam: ${upcoming.title} on ${upcoming.date}. Preparation tasks can be generated from its date and syllabus notes.`:'Add an examination to generate a preparation plan.';
}
function addAcademicEvent(item){
  const e={id:crypto.randomUUID(),type:item.type||'other',title:(item.title||'').trim(),date:item.date||today(),start:item.start||'',end:item.end||'',venue:item.venue||'',repeat:item.repeat||'once',weekday:item.weekday??'1',notes:item.notes||'',source:item.source||'manual'};
  if(!e.title||!e.date)return false;
  state.academicEvents.push(e);return true;
}
$('#academicEventForm').addEventListener('submit',e=>{
  e.preventDefault();
  const ok=addAcademicEvent({type:$('#academicType').value,title:$('#academicTitle').value,date:$('#academicDate').value,start:$('#academicStart').value,end:$('#academicEnd').value,venue:$('#academicVenue').value,repeat:$('#academicRepeat').value,weekday:$('#academicWeekday').value,notes:$('#academicNotes').value});
  if(!ok){toast('Enter an event title and date');return}
  const added=state.academicEvents[state.academicEvents.length-1];
  if(added.type==='assignment'){
    const key=`assignment:${added.id}`;
    if(!state.tasks.some(t=>t.sourceKey===key))state.tasks.push({id:crypto.randomUUID(),title:`Submit: ${added.title}`,area:'Academics',priority:'High',date:added.date,done:false,sourceKey:key});
  }
  e.target.reset();$('#academicDate').value=today();save();if(added.type==='exam')generateExamTasks();toast('Academic event added');
});
$('#academicFiles').addEventListener('change',async e=>{
  const files=[...e.target.files];if(!files.length)return;
  const status=$('#academicUploadStatus'),out=$('#academicExtracted');out.innerHTML='';
  for(const file of files){
    status.textContent=`Reading ${file.name}…`;
    try{
      const text=await extractAcademicFile(file);
      const doc={id:crypto.randomUUID(),name:file.name,type:file.type||file.name.split('.').pop(),uploadedAt:new Date().toISOString(),text:text.slice(0,60000)};
      state.academicDocuments.push(doc);
      const preview=text.slice(0,5000);
      const card=document.createElement('article');card.className='academic-document';
      const heading=document.createElement('b');heading.textContent=file.name;card.appendChild(heading);
      const info=document.createElement('p');info.className='muted';info.textContent=`Extracted ${text.length} characters. Review the text below, then add each confirmed class, exam or deadline using the form.`;card.appendChild(info);
      const pre=document.createElement('pre');pre.className='academic-preview';pre.textContent=preview||'No readable text found. For scanned PDFs or images, check that OCR loaded and try again.';card.appendChild(pre);
      const btn=document.createElement('button');btn.className='secondary';btn.textContent='Use document text as event notes';btn.addEventListener('click',()=>{$('#academicNotes').value=preview.slice(0,4000);$('#academicTitle').focus();});card.appendChild(btn);
      out.appendChild(card);
      const candidates=suggestAcademicCandidates(text,file.name);
      if(candidates.length){
        const review=document.createElement('div');review.className='academic-document';
        const label=document.createElement('b');label.textContent=`Suggested calendar entries (${candidates.length}) · review each before adding`;review.appendChild(label);
        candidates.slice(0,30).forEach((candidate,index)=>{
          const row=document.createElement('div');row.className='candidate-row';
          row.innerHTML=`<label>Type<select data-candidate-type="${index}"><option value="class" ${candidate.type==='class'?'selected':''}>Class</option><option value="exam" ${candidate.type==='exam'?'selected':''}>Exam</option><option value="assignment" ${candidate.type==='assignment'?'selected':''}>Assignment</option><option value="internal">Internal</option><option value="practical">Practical</option><option value="other">Other</option></select></label><label>Subject / event<input data-candidate-title="${index}" value="${escAcademic(candidate.title)}"></label><label>Date<input type="date" data-candidate-date="${index}" value="${candidate.date}"></label><label>Start<input type="time" data-candidate-start="${index}" value="${candidate.start||''}"></label><label>End<input type="time" data-candidate-end="${index}" value="${candidate.end||''}"></label>`;
          const add=document.createElement('button');add.className='secondary';add.textContent='Confirm this entry';add.addEventListener('click',()=>{
            const title=row.querySelector(`[data-candidate-title="${index}"]`).value.trim();
            const date=row.querySelector(`[data-candidate-date="${index}"]`).value;
            if(!title||!date){toast('Check the subject and date before confirming');return}
            const type=row.querySelector(`[data-candidate-type="${index}"]`).value;
            addAcademicEvent({type,title,date,start:row.querySelector(`[data-candidate-start="${index}"]`).value,end:row.querySelector(`[data-candidate-end="${index}"]`).value,source:file.name,notes:''});
            if(type==='assignment'){const ev=state.academicEvents[state.academicEvents.length-1];state.tasks.push({id:crypto.randomUUID(),title:`Submit: ${title}`,area:'Academics',priority:'High',date,done:false,sourceKey:`assignment:${ev.id}`})}
            save();if(type==='exam')generateExamTasks();row.remove();toast('Confirmed and added to academic calendar');
          });row.appendChild(add);review.appendChild(row);
        });
        out.appendChild(review);
      }
    }catch(err){const p=document.createElement('p');p.className='muted';p.textContent=`Could not read ${file.name}: ${err.message||err}`;out.appendChild(p)}
  }
  save();status.textContent=`Finished reading ${files.length} document(s). Review extracted text and manually confirm each calendar entry.`;e.target.value='';
});
function suggestAcademicCandidates(text,filename){
  const lines=text.split(/\r?\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
  const out=[],seen=new Set();
  const dateRe=/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d{2})\b|\b(20\d{2})-(\d{2})-(\d{2})\b/;
  const timeRe=/\b([01]?\d|2[0-3])[:.]([0-5]\d)\s*(AM|PM)?\b/ig;
  for(const line of lines){
    const dm=line.match(dateRe);if(!dm)continue;
    let date='';
    if(dm[4])date=`${dm[4]}-${dm[5]}-${dm[6]}`;
    else {let day=Number(dm[1]),month=Number(dm[2]),year=Number(dm[3]);if(day<=12&&month>12)[day,month]=[month,day];date=`${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`}
    const valid=new Date(date+'T12:00:00');if(Number.isNaN(valid.getTime())||valid.getFullYear()<2020)continue;
    const times=[...line.matchAll(timeRe)].map(m=>{let h=Number(m[1]),min=Number(m[2]),ap=(m[3]||'').toUpperCase();if(ap==='PM'&&h<12)h+=12;if(ap==='AM'&&h===12)h=0;return `${String(h).padStart(2,'0')}:${String(min).padStart(2,'0')}`});
    let title=line.replace(dateRe,' ').replace(timeRe,' ').replace(/[|,;:–—-]+/g,' ').trim();
    title=title.replace(/\s+/g,' ').slice(0,100)||filename.replace(/\.[^.]+$/,'');
    const lower=line.toLowerCase();
    const type=/exam|examination|paper|semester|end term|theory/i.test(lower)?'exam':/assignment|submission|submit|due date|deadline/i.test(lower)?'assignment':/lecture|class|tutorial|period|room|venue/i.test(lower)?'class':'other';
    const key=[date,times[0]||'',times[1]||'',title.toLowerCase()].join('|');
    if(!seen.has(key)){seen.add(key);out.push({date,start:times[0]||'',end:times[1]||'',title,type})}
  }
  return out;
}
async function extractAcademicFile(file){
  const ext=file.name.toLowerCase().split('.').pop();
  if(ext==='txt'||ext==='csv')return await file.text();
  const buf=await file.arrayBuffer();
  if(ext==='pdf'){
    if(!window.pdfjsLib)throw Error('PDF parser did not load. Check internet and reload.');
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:buf}).promise;let result='';
    for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i);const content=await page.getTextContent();result+=content.items.map(x=>x.str).join(' ')+'\\n'}
    if(result.trim().length<80)throw Error('This appears to be a scanned PDF. Convert pages to images or upload screenshots for OCR.');
    return result;
  }
  if(ext==='docx'){
    if(!window.mammoth)throw Error('Word parser did not load. Check internet and reload.');
    const r=await mammoth.extractRawText({arrayBuffer:buf});return r.value;
  }
  if(ext==='xlsx'||ext==='xls'){
    if(!window.XLSX)throw Error('Excel parser did not load. Check internet and reload.');
    const wb=XLSX.read(buf,{type:'array'});return wb.SheetNames.map(n=>'SHEET: '+n+'\\n'+XLSX.utils.sheet_to_csv(wb.Sheets[n])).join('\\n\\n');
  }
  if(['png','jpg','jpeg','webp'].includes(ext)){
    if(!window.Tesseract)throw Error('OCR engine did not load. Check internet and reload.');
    const result=await Tesseract.recognize(file,'eng');return result.data.text;
  }
  throw Error('Unsupported file type. Use PDF, image, XLS/XLSX, DOCX, CSV or TXT.');
}
function generateExamTasks(){
  const exams=(state.academicEvents||[]).filter(e=>e.type==='exam'&&e.date>=today());
  let made=0;
  exams.forEach(ex=>{
    const examDate=new Date(ex.date+'T12:00:00');
    const days=Math.max(1,Math.ceil((examDate-new Date(today()+'T12:00:00'))/86400000));
    const title=ex.title;
    const checkpoints=[14,7,3,1].filter(n=>days>=n);
    checkpoints.forEach(n=>{
      const d=new Date(examDate);d.setDate(d.getDate()-n);const date=d.toLocaleDateString('en-CA');
      const key=`exam:${ex.id}:${n}`;
      if(!state.tasks.some(t=>t.sourceKey===key)){
        state.tasks.push({id:crypto.randomUUID(),title:`${title}: ${n}-day revision checkpoint`,area:'Academics',priority:n<=3?'High':'Normal',date,done:false,sourceKey:key});made++;
      }
    });
    const topics=(ex.notes||'').split(/[\\n,;•]+/).map(x=>x.trim()).filter(x=>x.length>3&&x.length<100);
    if(topics.length){
      const prepDays=Math.max(1,Math.min(days-1,topics.length));
      topics.slice(0,prepDays).forEach((topic,i)=>{
        const d=new Date(today()+'T12:00:00');d.setDate(d.getDate()+i);
        const date=d.toLocaleDateString('en-CA'),key=`examtopic:${ex.id}:${i}`;
        if(!state.tasks.some(t=>t.sourceKey===key)){
          state.tasks.push({id:crypto.randomUUID(),title:`Revise ${topic} for ${title}`,area:'Academics',priority:'High',date,done:false,sourceKey:key});made++;
        }
      });
    }
  });
  save();toast(`${made} exam preparation task(s) created`);
}
$('#generateExamTasks').addEventListener('click',generateExamTasks);
document.addEventListener('click',e=>{
  const del=e.target.closest('[data-delete-academic]');
  if(del){const id=del.dataset.deleteAcademic;state.academicEvents=state.academicEvents.filter(x=>x.id!==id);state.classes=state.classes.filter(x=>x.id!==id);save();toast('Academic event removed')}
});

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

$('#taskDate').value=today();if($('#academicDate'))$('#academicDate').value=today();$('#classDate').value=today();$('#studyDate').value=today();$('#expenseDate').value=today();$('#selectedDate').value=today();render();if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
