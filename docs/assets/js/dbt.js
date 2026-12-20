'use strict';
(()=>{
const app=document.querySelector('#app'),key='prodelta-dbt-v1';
const topics=dbtTopics,questions=dbtBank.slice();
// Reserve 305–499 for dedicated forms, never sample them in general practice.
const practiceIds=dbtBank.map((_,i)=>i);
const forms=dbtExams.map(cases=>cases.flatMap(({lang,code,items})=>
 items.map(item=>questions.push({...item,lang,code})-1)));
const all=questions.map((_,i)=>i);
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const warn=()=>document.getElementById('storage').hidden=false;
let data={answers:{},practice:null,mock:null,result:null,steps:[],forms:{},history:[],days:{}};
try{Object.assign(data,JSON.parse(localStorage.getItem(key))||{})}catch{warn()}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{warn()}}
const shuffled=a=>{
 const copy=a.slice();
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
};
// Keep numeric single answers and the original question indices for saved sessions.
const keyFor=id=>questions[id].correct||[0];
const multiple=id=>keyFor(id).length>1;
const selected=a=>Array.isArray(a)?a:Number.isInteger(a)&&a>=0?[a]:[];
const rightAnswer=(id,a)=>{
 const values=selected(a),key=keyFor(id);
 return values.length===key.length&&key.every(v=>values.includes(v));
};
const mistakes=()=>all.filter(i=>data.answers[i]!==undefined&&!rightAnswer(i,data.answers[i]));
const domain=t=>practiceIds.filter(i=>questions[i].topic===t);
const checked=ids=>ids.filter(i=>data.answers[i]!==undefined).length;
const correct=(ids,answers)=>ids.filter(i=>rightAnswer(i,answers[i])).length;
const button=(action,label,cls='primary')=>'<button class="'+cls+'" data-act="'+action+'">'+label+'</button>';
const doc=t=>'<a href="'+topics[t][1]+'" target="_blank" rel="noopener">Read the dbt docs ↗</a>';
let page='home',active='practice';
function paint(html,view,focus=true){
 page=view;
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.view===view)));
 document.querySelector('#misses').textContent=mistakes().length;
 app.innerHTML=html;
 if(focus){
  const title=app.querySelector('h1');
  title.tabIndex=-1;
  title.focus({preventScroll:true});
  window.scrollTo(0,0);
 }
}
function graph(mode){
 const selectors=['+stg_orders','stg_orders','stg_orders+'];
 const text=['Include the upstream seed','Select only the staging model','Include the downstream mart'];
 document.querySelector('.studio').innerHTML=`
 <div class="row"><strong>delta_shop / lineage</strong><span class="tag">Interactive</span></div>
 <div class="graph">${['orders','stg_orders','paid_sales'].map((n,i)=>'<code class="'+(i===1||i===mode?'active':'')+'">'+n+'</code>').join('<i>→</i>')}</div>
 <div class="console" aria-live="polite"><span>$</span> dbt ls --select ${selectors[mode]}<br><span>${text[mode]}</span></div>
 <div class="row">${['Parents','Model','Children'].map((label,i)=>'<button data-act="graph-'+i+'" aria-pressed="'+(mode===i)+'">'+label+'</button>').join('')}</div>`;
}
const percentage=(hits,count)=>count?Math.round(100*hits/count)+'%':'—';
const score=s=>correct(s.ids,s.answers);
function strengths(){
 return topics.map(([title],index)=>{
  const ids=all.filter(i=>questions[i].topic===index);
  const seen=checked(ids),hits=correct(ids,data.answers);
  return {index,title,seen,hits,rate:seen?hits/seen:null};
 }).sort((a,b)=>(a.rate??2)-(b.rate??2)||b.seen-a.seen);
}
function focusTopics(){
 const rows=strengths();
 // Revisit mistakes, then establish a baseline in unseen topics.
 return [...rows.filter(r=>r.rate!==null&&r.rate<1),...rows.filter(r=>!r.seen),...rows.filter(r=>r.rate===1)];
}
function formCards(){
 return '<div class="forms">'+forms.map((ids,i)=>{
  const last=data.forms[i],running=data.mock?.form===i;
  const title=running?'Resume →':last?'Retake':'View exam →';
  return `<article><div class="eyebrow">Mock 0${i+1}</div><h3>${['Orders & refunds','Customers & inventory','Revenue & pricing'][i]}</h3>
  <p>${running?answered(data.mock)+' answered':last?'Latest · '+score(last)+' / 65':'65 questions · 120 min'}</p>
  <div class="row">${data.mock&&!running?'<small>Finish active mock first</small>':button('form-'+i,title,'text')}${last?button('past-'+i,'Review','text'):''}</div></article>`;
 }).join('')+'</div>';
}
function readiness(){
 const rows=strengths(),focus=focusTopics()[0],last=data.result;
 const summary=last?(score(last)*100>=65*last.ids.length?'At or above 65%':'Below 65%'):'No mock submitted';
 paint(`<div class="wrap study">
 ${button('home','← Overview','text')}
 <section class="panel"><div class="eyebrow">Exam readiness</div>
 <h1>${last?percentage(score(last),last.ids.length)+' · '+summary:summary}</h1>
 <p>${last?safe(last.name)+' · '+score(last)+' / '+last.ids.length+' correct. ':''}The 65% reference is the published exam threshold. Practice results do not predict your exam score.</p>
 <div class="actions">${button('plan','Seven-day plan →')}${button('exam',data.mock?'Resume mock':'Mixed mock','secondary')}</div>
 </section>
 <section class="panel"><h2>Topic accuracy</h2>
 <p class="muted">Latest answer per question across practice and submitted mocks. Skipped mock questions count as misses. Topics with fewer than five results have limited evidence.</p>
 <div class="focus-box"><strong>${focus.seen?(focus.rate<1?'Lowest accuracy':'Keep practising'):'Start here'} · ${focus.title}</strong> ${button('drill-'+focus.index,'Practise 10 →','text')}</div>
 ${rows.map(r=>`<div class="skill"><div class="row"><button class="text" data-act="drill-${r.index}">${r.title}</button><span>${r.seen?r.hits+' / '+r.seen+' · '+percentage(r.hits,r.seen):'Unseen'}</span></div>
 <progress aria-label="${r.title}" value="${r.hits}" max="${r.seen||1}"></progress></div>`).join('')}
 </section>
 <section class="panel"><h2>Mock history</h2>
 ${data.history.length?data.history.slice().reverse().map(h=>`<p class="row"><span>${safe(h.name)} · ${new Date(h.at).toLocaleDateString()}</span><strong>${h.score} / 65 · ${percentage(h.score,65)}</strong></p>`).join(''):'<p>Complete a timed session to track your scores here.</p>'}
 ${data.result?button('results','Review latest answers →','text'):''}</section></div>`,'readiness');
}
function plan(){
 const [first,second]=focusTopics();
 const days=[
  ['Set a baseline','Take Mock 1 and review the explanations.','form-0',0],
  [first.title,'Work through 10 questions. Explain your mistakes in your own words.','drill-'+first.index],
  ['Trace a model','Use the build lab to change a model, inspect compiled SQL and break a test.','lab'],
  ['Check progress','Take Mock 2 and compare your topic scores with the first attempt.','form-1',1],
  [second.title,'Practise 10 questions, then revisit the items you missed.','drill-'+second.index],
  ['Final rehearsal','Take Mock 3 in one sitting. Review the SQL, YAML and Jinja examples.','form-2',2],
  ['Light review',mistakes().length?'Review your '+mistakes().length+' outstanding mistakes and retry the difficult ones.':'Review the last mock or complete a short practice session.',mistakes().length?'review':data.result?'results':'daily']
 ];
 const done=i=>days[i][3]===undefined?data.days[i]:!!data.forms[days[i][3]];
 paint(`<div class="wrap study">${button('home','← Overview','text')}
 <section class="panel"><div class="eyebrow">Exam week</div><h1>Seven-day study plan</h1>
 <p>${days.filter((_,i)=>done(i)).length} / 7 complete · Mock days update on submission. Mark other days complete yourself. Upcoming drills adapt to your scores.</p>
 ${button('readiness','See topic accuracy →','text')}
 ${days.map(([name,detail,action,form],i)=>{
 const finished=done(i),busy=form!==undefined&&data.mock&&data.mock.form!==form;
 return `<article class="plan-day"><div class="eyebrow">Day ${i+1} · ${form===undefined?'20–40 min':'120 min'}${finished?' · Complete ✓':''}</div>
 <h3>${safe(data.days[i]||name)}</h3><p>${detail}</p>
 <div class="row">${button(finished&&form!==undefined?'past-'+form:busy?'exam':action,finished&&form!==undefined?'Review mock':busy?'Resume active mock':form!==undefined&&data.mock?'Resume →':'Open →','text')}
 ${form===undefined?button('day-'+i,finished?'Undo':'Mark complete','secondary'):''}</div></article>`;
 }).join('')}</section></div>`,'plan');
 app.querySelectorAll('[data-act^="day-"]').forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.act.split('-')[1]);
  if(data.days[i])delete data.days[i];else data.days[i]=days[i][0];
  save();plan();
  app.querySelector('[data-act="day-'+i+'"]').focus();
 });
}
function snippet(q){
 return q.code?'<div class="case"><small>'+safe(q.lang)+'</small><pre><code>'+safe(q.code)+'</code></pre></div>':'';
}
function home(){
 const n=checked(all),m=mistakes().length;
 paint(`<div class="hero"><div class="wrap"><div class="split">
 <div><div class="eyebrow">Certification practice / dbt</div>
 <h1>dbt Analytics<br><em>Engineering</em></h1>
 <p>305 practice questions and three dedicated mock exams. Read SQL, YAML and Jinja, then test your skills in the build lab.</p>
 <div class="actions">${button('daily',data.practice?'Resume practice →':'Start 10 questions →')}${button('exam',data.mock?'Resume mock':'Mixed mock','outline')}</div></div>
 <section class="studio" aria-label="Interactive selector example"></section></div>
 <dl class="stats"><div><dt>Attempted</dt><dd>${n} / ${all.length}</dd></div><div><dt>Latest accuracy</dt><dd>${n?Math.round(correct(all,data.answers)*100/n)+'%':'—'}</dd></div><div><dt>To revisit</dt><dd>${m}</dd></div><div><dt>Lab steps</dt><dd>${data.steps.length} / 7</dd></div></dl></div></div>
 <div class="wrap section">
 <div class="row prep-links">${button('readiness','Exam readiness →','secondary')}${button('plan','Seven-day plan →','secondary')}</div>
 <div class="row"><h2>Three timed mocks</h2><small>${Object.keys(data.forms).length} / 3 complete</small></div>
 <p class="muted">Each exam has its own 65 questions, separate from the practice bank.</p>
 ${formCards()}
 <div class="row"><h2>Study by topic</h2>${button('lab','Open the build lab ↗','text')}</div>
 <p class="muted">Pick a topic for a full set with explanations after each answer. Missed questions come first, followed by new ones.</p>
 ${data.result?button('results','Review last mock · '+correct(all,data.result.answers)+'/65 →','text'):''}
 <div class="panel list">${topics.map(([title],i)=>{
 const ids=domain(i);
 return '<button class="line" data-act="topic-'+i+'"><span class="number">0'+(i+1)+'</span><b>'+title+'</b><small>'+correct(ids,data.answers)+' / '+ids.length+' correct</small><span>→</span></button>';
 }).join('')}</div>
 <p class="muted">${all.length} original questions · ${all.filter(multiple).length} with multiple answers. The mixed mock samples the 305 practice questions. Retakes repeat questions.</p></div>`,'home');
 graph(0);
}
function topicIds(n){
 const rank=id=>data.answers[id]===undefined?1:rightAnswer(id,data.answers[id])?2:0;
 return shuffled(domain(n)).sort((a,b)=>rank(a)-rank(b));
}
function mockIds(){
 // Eight per topic, including one multiple-answer item, and one additional item.
 const ids=topics.flatMap((_,t)=>{
  const pool=shuffled(domain(t));
  return [pool.find(multiple),...pool.filter(i=>!multiple(i)).slice(0,7)];
 });
 return shuffled([...ids,shuffled(practiceIds).find(i=>!ids.includes(i))]);
}
function daily(){
 if(data.practice)return resume('practice');
 const missed=shuffled(mistakes().filter(i=>i<dbtBank.length)),newIds=shuffled(practiceIds.filter(i=>data.answers[i]===undefined));
 const ids=missed.slice(0,5);
 for(const t of shuffled(topics.map((_,i)=>i))){
  const id=newIds.find(i=>questions[i].topic===t);
  if(id!==undefined)ids.push(id);
 }
 start([...new Set([...ids,...newIds,...missed,...shuffled(practiceIds)])].slice(0,10),'Daily practice');
}
function start(ids,name,mock=false,form=null){
 if(!ids.length)return home();
 if(!mock&&data.practice&&!confirm('Replace your current practice session? Checked answers will stay saved.'))return;
 const type=mock?'mock':'practice';
 data[type]={ids,name,form,at:0,answers:{},flags:{},order:ids.map(id=>shuffled(questions[id].choices.map((_,i)=>i))),end:mock?Date.now()+7200000:null};
 save();resume(type);
}
function resume(type){active=type;question()}
function exam(form=null){
 if(data.mock)return resume('mock');
 paint(`<div class="wrap study"><section class="panel"><div class="eyebrow">${form===null?'Mixed mock':'Mock '+(form+1)}</div><h1>65 questions · 120 minutes</h1>
 <p>Answer in any order. Flag uncertain choices, then submit to see explanations and scores by topic. Unanswered questions count as incorrect.</p>
 <p>Select one answer with a circle or two with square boxes. Both correct choices are required for credit. This independent practice set uses a mix of topics and may differ from the exam.</p>
 <p> ${form===null?'Drawn from regular practice.':'Five questions share each case. Read the example above each question.'} The timer keeps running when you leave. Return in this browser to continue.</p>
 <div class="actions">${button(form===null?'begin':'launch-'+form,'Start timer →')}${button('home','Back','secondary')}</div></section></div>`,'exam');
}
function answerText(id,a){
 return selected(a).map(v=>safe(questions[id].choices[v])).join(' · ')||'Skipped';
}
function explanation(id,answer){
 const q=questions[id],ok=rightAnswer(id,answer);
 return `<div class="feedback ${ok?'good':'bad'}"><strong>${ok?'Correct':selected(answer).length?'Incorrect':'Unanswered'}</strong>
 <p>Correct ${multiple(id)?'answers':'answer'} · ${answerText(id,keyFor(id))}</p>
 <p>${safe(q.why)}</p>${doc(q.topic)}</div>`;
}
function choices(s,id,done,mock){
 const multi=multiple(id),values=selected(s.answers[id]??s.drafts?.[id]),q=questions[id];
 return `<fieldset class="options"><legend class="muted">${multi?'Select two answers.':'Select one answer.'} ${mock?'You can change your selection until submission.':multi?'Check both choices together.':'Feedback appears immediately.'}</legend>
 ${s.order[s.at].map(v=>{
  const picked=values.includes(v),correct=keyFor(id).includes(v);
  return `<label class="choice ${done?(correct?'good':picked?'bad':''):''}">
   <input type="${multi?'checkbox':'radio'}" name="answer" value="${v}" data-act="answer-${v}" ${picked?'checked':''} ${done?'disabled':''}>
   <span>${safe(q.choices[v])}</span></label>`;
 }).join('')}</fieldset>
 ${multi&&!mock&&!done?'<button class="primary" data-act="check" '+(values.length===2?'':'disabled')+'>Check answers</button>':''}`;
}
function complete(s,id){
 return selected(s.answers[id]).length===keyFor(id).length;
}
const answered=s=>s.ids.filter(id=>complete(s,id)).length;
function question(focus=true){
 const s=data[active],mock=active==='mock',id=s.ids[s.at],q=questions[id],a=s.answers[id],done=!mock&&a!==undefined;
 const count=answered(s);
 paint(`<div class="wrap study">
 <div class="row">${button('home','← Overview','text')}<span>${s.name} · ${s.at+1} / ${s.ids.length}</span>${mock?'<b id="clock"></b>':''}</div>
 <progress value="${count}" max="${s.ids.length}" aria-label="Answered"></progress>
 <section class="panel"><div class="eyebrow">${topics[q.topic][0]}</div><h1>${safe(q.prompt)}</h1>${snippet(q)}
 ${choices(s,id,done,mock)}
 <div role="status">${done?explanation(id,a):''}</div>
 <div class="actions">${s.at?button('back','Previous','secondary'):''}${mock?button('flag',s.flags[id]?'Unflag':'Flag','secondary'):''}
 ${s.at<s.ids.length-1?(mock||done?button('next','Next →'):''):mock?'':done?button('finish','See results →'):''}
 ${mock?button('finish','Submit mock','text'):''}</div></section>
 ${mock?`<details><summary>${count} answered · ${Object.values(s.flags).filter(Boolean).length} flagged · Jump to question</summary>
 <div class="jump">${s.ids.map((v,i)=>`<button class="${complete(s,v)?'done':''} ${s.flags[v]?'flag':''}" aria-label="Question ${i+1}${s.flags[v]?', flagged':''}" aria-current="${s.at===i}" data-act="jump-${i}">${i+1}</button>`).join('')}</div></details>`:''}</div>`,'session',focus);
 limitChoices();tick();
}
function finish(type,auto=false){
 const s=data[type];if(!s)return;
 if(type==='mock'&&!auto&&!confirm('Submit now? '+(s.ids.length-answered(s))+' unanswered.'))return;
 if(type==='mock'){
  for(const id of s.ids)data.answers[id]=s.answers[id]??-1;
  data.result=s;
  if(Number.isInteger(s.form))data.forms[s.form]=s;
  data.history.push({name:s.name,score:score(s),at:Date.now()});
 }
 data[type]=null;save();
 if(!auto||page==='session'&&active==='mock')results(s);
 else if(page==='home')home();
 else if(page==='plan')plan();
 else if(page==='readiness')readiness();
}
function tick(){
 if(!data.mock)return;
 const left=Math.ceil((data.mock.end-Date.now())/1000);
 if(left<=0)return finish('mock',true);
 const c=document.getElementById('clock');
 if(c)c.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
}
function reviewRows(ids,answers){
 return ids.map(id=>{
  const q=questions[id],v=answers[id];
  return `<details><summary>${rightAnswer(id,v)?'✓':'○'} ${safe(q.prompt)}</summary>${snippet(q)}<p>Your answer · ${answerText(id,v)}</p>${explanation(id,v)}</details>`;
 }).join('');
}
function results(s){
 const right=correct(s.ids,s.answers),missed=s.ids.filter(i=>!rightAnswer(i,s.answers[i]));
 paint(`<div class="wrap study"><section class="panel"><div class="eyebrow">${s.name} · Results</div><h1>${right} / ${s.ids.length} correct · ${Math.round(right*100/s.ids.length)}%</h1>
 ${topics.map(([t],i)=>{const ids=s.ids.filter(id=>questions[id].topic===i);return ids.length?'<p class="row">'+t+'<b>'+correct(ids,s.answers)+' / '+ids.length+'</b></p>':''}).join('')}
 <div class="actions">${missed.length?button('retry','Retry missed · '+missed.length):button('lab','Try the build lab')}${button('readiness','Exam readiness','secondary')}${button('home','Overview','secondary')}</div></section>
 <section class="panel"><h2>Answer review</h2>${reviewRows(s.ids,s.answers)}</section></div>`,'results');
 const retry=app.querySelector('[data-act=retry]');
 if(retry)retry.onclick=()=>start(missed,'Retry');
}
function review(){
 const ids=mistakes();
 paint(`<div class="wrap study"><section class="panel"><h1>Review mistakes</h1><p>${ids.length?'Correct a missed question to remove it from this list.':'No outstanding mistakes. Try a short session to find your next topic.'}</p>
 ${ids.length?button('mistakes','Retry '+ids.length+' →'):button('daily','Open practice →')}
 ${reviewRows(ids,data.answers)}</section></div>`,'review');
}
const tasks=[
 ['Build the shop','Extract the project, open a terminal in delta_shop and use a clean Python 3.11 virtual environment. Install the packages, then build. Which objects are persisted?', 'python -m pip install "dbt-core>=1.11,<1.12" dbt-duckdb\ndbt debug --profiles-dir .\ndbt build --profiles-dir .','The orders seed is a table, stg_orders is a view, and paid_sales overrides the project default to create a table.'],
 ['Rebuild paid_sales.sql','Rewrite the mart from scratch. Use ref, filter paid orders and return one row per paying customer. Verify the total, then change order 2 to paid in the CSV and rebuild. Restore it afterwards.', 'dbt build --profiles-dir .\ndbt show --inline "select sum(revenue) from {{ ref(\'paid_sales\') }}" --profiles-dir .','Start at €249. Changing order 2 adds €30. Grouping by order instead of customer would leave two rows for customer 101.'],
 ['Debug a broken ref','Change stg_orders to stg_order in the mart reference. Predict the error, run compile, repair the typo and inspect the compiled SQL.', 'dbt compile --profiles-dir .','A missing node blocks compilation. After the fix, target/compiled contains a resolved relation name.'],
 ['Read the graph','List the parents of paid_sales, then move the plus to the other side. Which nodes disappear?', 'dbt ls --select +paid_sales --resource-type model --profiles-dir .','The first command lists both models. The seed is excluded by the type filter. A trailing plus here lists only paid_sales.'],
 ['Break a quality check','Duplicate order 1 in the CSV. Predict the first failing test and what happens to paid_sales. Remove the duplicate and build again.', 'dbt build --profiles-dir .','The unique test on stg_orders.order_id fails. The downstream mart is skipped. Its previously built table may still exist.'],
 ['Document the interface','Add a revenue column description to paid_sales in schema.yml. Explain what you would change if a vendor supplied orders directly.', 'dbt docs generate --profiles-dir .','Describe revenue as paid euros per customer. Declare an external orders table in sources and use source instead of referencing a seed.'],
 ['Build only what changed','Copy target/manifest.json into a new baseline folder. Edit stg_orders to trim status before lower. Predict the affected models.', 'dbt ls --select state:modified+ --state baseline --resource-type model --profiles-dir .','The SQL edit selects stg_orders and the trailing plus includes paid_sales. A data-only change would not have the same effect.']
];
function lab(){
 const next=tasks.findIndex((_,i)=>!data.steps.includes(i));
 paint(`<div class="wrap study"><section class="panel"><div class="eyebrow">Delta Shop / Local dbt project</div><h1>Why is paid revenue €249?</h1>
 <p>Five orders. Two models. One sales number. Download the starter project and run it locally with dbt Core and DuckDB. Mark the steps yourself as you verify them.</p>
 <a download="Delta-Shop.zip" href="data:application/zip;base64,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" class="secondary">Download project ↓</a>
 <p>${data.steps.length} of 7 complete</p>
 ${tasks.map(([name,brief,cmd,check],i)=>`<details ${i===next?'open':''}><summary>${data.steps.includes(i)?'✓':i+1+' ·'} ${name}</summary><p>${brief}</p><pre>${safe(cmd)}</pre><details><summary>Check your reasoning</summary><p>${check}</p></details>${button('step-'+i,data.steps.includes(i)?'Mark incomplete':'Mark complete','text')}</details>`).join('')}</section></div>`,'lab');
}
function record(s,id,value){
 s.answers[id]=value;
 if(active==='practice'){
  data.answers[id]=value;
  if(s.drafts)delete s.drafts[id];
 }
 save();question(false);
 app.querySelector(active==='mock'?'input:checked':'.actions .primary')?.focus({preventScroll:true});
}
function limitChoices(){
 const inputs=[...app.querySelectorAll('.options input[type=checkbox]')];
 if(!inputs.length||app.querySelector('.feedback'))return;
 const full=inputs.filter(i=>i.checked).length===2;
 inputs.forEach(i=>i.disabled=full&&!i.checked);
 const check=app.querySelector('[data-act=check]');
 if(check)check.disabled=!full;
}
app.addEventListener('change',event=>{
 const input=event.target;
 if(!input.matches('.options input'))return;
 if(active==='mock'&&Date.now()>=data.mock.end){tick();return}
 const s=data[active],id=s.ids[s.at];
 if(!multiple(id))return record(s,id,Number(input.value));
 const values=[...app.querySelectorAll('.options input:checked')].map(i=>Number(i.value));
 if(active==='practice'){
  s.drafts??={};
  s.drafts[id]=values;
  limitChoices();save();
 }else{
  if(values.length)s.answers[id]=values;
  else delete s.answers[id];
  save();question(false);
  app.querySelector('[data-act="answer-'+input.value+'"]')?.focus({preventScroll:true});
 }
});
document.addEventListener('click',event=>{
 const b=event.target.closest('button');
 if(!b||!b.isConnected)return;
 const [action,value]=(b.dataset.view||b.dataset.act||'').split('-'),n=Number(value);
 const s=data[active];
 if(data.mock&&Date.now()>=data.mock.end){tick();return}
 switch(action){
 case 'home':home();break;
 case 'graph':graph(n);app.querySelector('[data-act="graph-'+n+'"]').focus({preventScroll:true});break;
 case 'daily':daily();break;
 case 'lab':lab();break;
 case 'step':data.steps=data.steps.includes(n)?data.steps.filter(i=>i!==n):[...data.steps,n];save();lab();break;
 case 'review':review();break;
 case 'mistakes':start(mistakes(),'Mistakes');break;
 case 'exam':exam();break;
 case 'form':exam(n);break;
 case 'launch':if(!data.mock)start(forms[n],'Mock '+(n+1),true,n);break;
 case 'past':results(data.forms[n]);break;
 case 'readiness':readiness();break;
 case 'plan':plan();break;
 case 'drill':start(topicIds(n).slice(0,10),topics[n][0]);break;
 case 'begin':start(mockIds(),'Timed mock',true);break;
 case 'results':results(data.result);break;
 case 'topic':start(topicIds(n),topics[n][0]);break;
 case 'check':{
  const id=s.ids[s.at],values=s.drafts?.[id];
  if(active==='practice'&&values?.length===keyFor(id).length)record(s,id,values);
  break;
 }
 case 'flag':s.flags[s.ids[s.at]]=!s.flags[s.ids[s.at]];save();question(false);break;
 case 'jump':case 'back':case 'next':s.at=action==='jump'?n:s.at+(action==='back'?-1:1);save();question();break;
 case 'finish':finish(active);break;
 }
});
home();tick();setInterval(tick,1000);
})();
