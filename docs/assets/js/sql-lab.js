'use strict';
(()=>{const $=id=>document.getElementById(id),root=$('project');if(!root)return;
const tasks=window.prodeltaCodingTasks.filter(t=>t.language==='sql');
const levels=['beginner','intermediate','advanced'];
tasks.sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level));
let task=0,worker=null,timeout=null,seq=0;const status=$('sql-status'),editor=$('sql-editor'),output=$('sql-output');const workerURL=new URL('sql-worker.js?v=2',document.currentScript.src);
const drafts=new Map(),solved=new Set(window.academyProgress.read().solved);
function attempts(submission){
  const key=tasks[task].id;
  if(submission)window.academyProgress.change(data=>{
    data.sqlAttempts ||= {};
    const count=data.sqlAttempts[key] ||= {total:0,wrong:0};
    count.total++;
    if(submission==='wrong')count.wrong++;
  });
  const {total=0,wrong=0}=window.academyProgress.read().sqlAttempts?.[key]||{};
  $('sql-count').textContent='Submissions: '+total+' · Incorrect: '+wrong;
  $('sql-next').textContent=solved.has(key)?'Solved. Choose another challenge to keep practising.':
    wrong>=3?'Try again or compare your work with the answer below.':
    wrong?'Read the feedback below, then edit your query and resubmit.':'Run your query to inspect the data. Use the hint if you get stuck.';
  $('sql-solution-panel').hidden=wrong<3;
  $('sql-solution').textContent=wrong>=3?tasks[task].reference:'';
}
function renderTasks(){const level=$('sql-level').value,list=$('sql-task-list');list.replaceChildren();tasks.forEach((t,i)=>{if(level!=='all'&&level!==t.level)return;const b=document.createElement('button');b.type='button';b.dataset.sqlTask=String(i);b.setAttribute('aria-pressed',String(i===task));const title=document.createElement('strong');title.textContent=t.title;const meta=document.createElement('small');meta.textContent=t.level.charAt(0).toUpperCase()+t.level.slice(1)+(solved.has(t.id)?' · ✓ Solved':'');b.append(title,meta);b.onclick=()=>{drafts.set(tasks[task].id,editor.value);cancel();showTask(i);editor.value=drafts.get(t.id)||''};list.append(b)})}
function showTask(i){
  task=i;
  const tables=[...document.querySelectorAll('.schema-list p')].filter(p=>{
    const name=p.querySelector('strong').textContent;
    return tasks[i].reference.toLowerCase().split(/[^a-z_]+/).includes(name);
  });
  $('sql-tables').replaceChildren(...tables.map(p=>p.cloneNode(true)));
$('sql-task-level').textContent=tasks[i].level;renderTasks();for(const id of ['sql-hint-panel','sql-solution-panel']){const d=$(id);if(d)d.open=false}$('sql-task-title').textContent=tasks[i].title;$('sql-task-description').textContent=tasks[i].prompt;$('sql-hint').textContent=tasks[i].hint;attempts();root.querySelectorAll('[data-sql-task]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.sqlTask===i)));output.replaceChildren();status.dataset.outcome='neutral';status.textContent='Ready. Write a query and run it.'}
function setBusy(b){$('sql-run').disabled=b;$('sql-check').disabled=b;}
function cancel(){clearTimeout(timeout);if(worker){worker.terminate();worker=null}seq++;setBusy(false)}
function table(result){output.replaceChildren();if(!result||!result.columns.length){output.textContent='No rows returned.';return}const t=document.createElement('table'),caption=document.createElement('caption');caption.textContent=result.values.length+' result row(s)'+(result.truncated?' · first 200 shown':'');t.append(caption);const head=t.createTHead().insertRow();for(const c of result.columns){const th=document.createElement('th');th.scope='col';th.textContent=c;head.append(th)}const body=t.createTBody();for(const row of result.values){const tr=body.insertRow();for(const v of row)tr.insertCell().textContent=v===null?'NULL':String(v)}output.append(t)}
function run(check){const query=editor.value.trim();if(!query){status.textContent='Enter a SQL query first.';return}cancel();const id=seq;setBusy(true);status.textContent='Running SQLite…';output.replaceChildren();try{worker=new Worker(workerURL)}catch(e){status.textContent='Unable to start SQL engine: '+e.message;setBusy(false);return}worker.onmessage=e=>{if(id!==seq)return;const d=e.data;cancel();if(check)attempts(d.correct?'correct':'wrong');if(d.error){status.dataset.outcome='wrong';status.textContent=d.error;return}table(d.result);if(check&&d.correct){solved.add(tasks[task].id);
window.academyProgress.change(data=>{window.academyProgress.activity(data);data.solved=[...new Set([...data.solved,tasks[task].id])]});
renderTasks();attempts()}status.dataset.outcome=check?(d.correct?'correct':'wrong'):'neutral';status.textContent=check?(d.correct?'Correct — your query matched both dataset variants.':d.reason+' '+tasks[task].hint):'Preview only. Submit your query to check it.'};worker.onerror=()=>{if(id!==seq)return;cancel();status.textContent='SQL engine could not load. Please try again.'};timeout=setTimeout(()=>{if(id!==seq)return;cancel();status.textContent='Query stopped after 12 seconds. Simplify your query and retry.'},12000);worker.postMessage({query,reference:check?tasks[task].reference:null})}
$('sql-level').onchange=()=>{const level=$('sql-level').value;if(level==='all'||tasks[task].level===level){renderTasks();return}drafts.set(tasks[task].id,editor.value);cancel();const i=tasks.findIndex(t=>t.level===level);if(i>=0){showTask(i);editor.value=drafts.get(tasks[i].id)||''}};$('sql-run').onclick=()=>run(false);$('sql-check').onclick=()=>run(true);$('sql-reset').onclick=()=>{cancel();editor.value='';drafts.delete(tasks[task].id);showTask(task)};editor.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run(false)}});
const returnTarget=new URLSearchParams(location.search).get('from');
const destinations={plan:'Study plan',round:'Competition',workspace:'My workspace',study:'Learning path',interviews:'Interviews'};
if(Object.hasOwn(destinations,returnTarget)){
  const exit=document.querySelector('.workspace-exit');
  exit.textContent='← '+destinations[returnTarget];
  exit.href='academy.html#'+returnTarget;
  if(document.referrer&&new URL(document.referrer).pathname.endsWith('/academy.html')&&history.length>1){
    exit.onclick=event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      history.back();
    };
  }
}
const today=new Date();
const day=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000;
$('today-task').href='sql-lab.html?task='+tasks[day%tasks.length].id;
const requestedTask = new URLSearchParams(location.search).get('task');
const initialTask = tasks.findIndex(t => t.id === requestedTask);
$('lesson-return').hidden=new URLSearchParams(location.search).get('from')!=='lessons';
if(!$('lesson-return').hidden)$('lesson-return').href='academy.html?lesson='+encodeURIComponent(requestedTask)+'#library';
showTask(initialTask < 0 ? tasks.findIndex(t=>t.level==='beginner') : initialTask);
if(tasks[task].id!=='sql-007')editor.value='';
})();