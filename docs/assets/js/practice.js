'use strict';
(() => {
 const $ = id => document.getElementById(id);
 const subjects = ['Analytics','SQL','Data engineering'];
 const chart = '<div class="plot"><div class="legend"><span>Revenue</span><span>Total costs</span></div>' +
   [['Jan',8000,5000],['Feb',10000,8000]].map(([m,r,c]) =>
   '<div class="series"><strong>'+m+'</strong>'+[r,c].map(value=>'<i style="width:'+value/100+'%"></i>€'+value.toLocaleString('en-US')).join('')+'</div>').join('')+'</div>';
 function table(rows){
   return '<table>'+rows.map((row,i)=>'<tr>'+row.map(value=>i?'<td>'+value+'</td>':'<th>'+value+'</th>').join('')+'</tr>').join('')+'</table>';
 }
 const orders = table([['id','customer','amount','status'],[1,'Ana',80,'paid'],[2,'Tom',50,'pending'],[3,'Ana',20,'paid'],[4,'Leo',60,'paid']]);
 const events = table([['Event','Order','Amount','Received'],['E1','A','€80','09:01'],['E1','A','€80','09:05'],['E2','A','€20','09:06'],['E3','B','€60','09:08']]);
 const tasks = [
  ['Sales rose. What happened to profit?','A shop earned more revenue in February. Compare the two months. How did profit change?',chart,['Up €2,000','Down €1,000','No change'],1,'Subtract costs from revenue for each month.','January profit was €3,000. February profit was €2,000. Costs grew €1,000 more than revenue.'],
  ['How far did the margin fall?','Profit margin is profit divided by revenue. By how many percentage points did it fall from January to February?',chart,['17.5 points','20 points','37.5 points'],0,'Calculate each margin, then subtract the smaller percentage.','January was 3,000 / 8,000 = 37.5%. February was 2,000 / 10,000 = 20%. The difference is 17.5 points.'],
  ['Set a revenue target','Assume February costs stay fixed at €8,000. What revenue would restore the January profit margin?',chart,['€11,000','€12,000','€12,800'],2,'What share of January revenue went to costs?','Costs were 62.5% of January revenue. Divide €8,000 by 0.625 to get €12,800.'],
  ['Find completed sales','Use the orders table to return one number, the total amount for paid orders only.',orders,null,null,'Use SUM(amount) and filter on status.','Add the paid amounts only. The pending €50 does not count.','SELECT SUM(amount) FROM orders WHERE status = \'paid\''],
  ['Rank paying customers','From orders, return customer and total paid amount per customer, highest total first. Break ties by customer name A–Z.',orders,null,null,'Filter before grouping. Sort by the sum, then customer.','Ana paid €100 across two orders, Leo paid €60.','SELECT customer,SUM(amount) FROM orders WHERE status = \'paid\' GROUP BY customer ORDER BY SUM(amount) DESC,customer'],
  ['Track cumulative sales','Return id and the running total of paid orders in ascending id order. Exclude pending orders.',orders,null,null,'Use SUM as a window function ordered by id.','Filter to paid orders before computing the running sum.','SELECT id,SUM(amount) OVER (ORDER BY id) FROM orders WHERE status = \'paid\' ORDER BY id'],
  ['Spot the duplicate','Every payment has a unique event ID. A retry sent the same payment twice. Which event was repeated?',events,['E3','E2','E1'],2,'Look for the same event at two different arrival times.','E1 arrived twice. E2 is a separate payment on the same order.'],
  ['Keep valid instalments','One order can have several payments. Count each payment once, even after a retry. What is the correct total?',events,['€140','€160','€240'],1,'Deduplicate by event, not order.','Count E1, E2 and E3 once each. €80 + €20 + €60 = €160.'],
  ['Handle a conflicting retry','Payment events are immutable. Another E1 arrives for €85. No correction was authorised. What should the pipeline do?',events,['Flag the conflict','Keep the latest','Add both'],0,'A normal retry repeats the original amount.','Isolate the conflicting event, preserve the original and alert the owner before publishing an affected total.']
 ];
 const key='prodelta-practice-v1';
 let state={records:{},current:0}, choice=-1, passed=false, worker, timer;
 try {
  const prior=JSON.parse(localStorage.getItem(key));
  if(prior?.records && tasks[prior.current]) state=prior;
 } catch { $('local-note').textContent='Temporary guest session. Browser storage is unavailable.'; }
 const item=()=>state.records[state.current] ||= {tries:0};
 function update(){
  try{localStorage.setItem(key,JSON.stringify(state));}catch{$('local-note').textContent='Temporary guest session. Browser storage is unavailable.';}
  const counts=subjects.map((s,i)=>tasks.slice(i*3,i*3+3).filter((_,j)=>state.records[i*3+j]?.done).length);
  const total=counts.reduce((a,b)=>a+b,0), pct=Math.round(100*total/tasks.length)+'%';
  $('ring').style.setProperty('--done',pct);$('percent').textContent=pct;
  $('solved').textContent=total+' / '+tasks.length;
  $('bars').innerHTML=subjects.map((s,i)=>'<div>'+s+'<i style="--done:'+100*counts[i]/3+'%"></i><span>'+counts[i]+' / 3</span></div>').join('');
  $('later').setAttribute('aria-pressed',!!item().saved);
  $('later').lastChild.textContent=item().saved?'Saved':'Save';
 }
 function stop(){
  worker?.terminate();clearTimeout(timer);$('submit-task').disabled=false;
 }
 function show(index){
  stop();state.current=index;choice=-1;passed=false;
  const [title,body,sample,options]=tasks[index];
  $('problem-title').textContent=title;$('problem-text').textContent=body;$('sample').innerHTML=sample;
  $('feedback').textContent='';$('answers').replaceChildren();$('coding').hidden=!!options;
  $('query').value='SELECT * FROM orders';
  $('submit-task').textContent=options?'Check answer →':'Run & check →';
  for(const name of ['subjects','levels']){
   [...$(name).children].forEach((btn,i)=>{
    const subject=name==='subjects';
    btn.setAttribute('aria-pressed',i===(subject?Math.floor(index/3):index%3));
    btn.onclick=()=>show(subject?i*3+index%3:index-index%3+i);
   });
  }
  options?.forEach((label,i)=>{
   const button=document.createElement('button');
   button.innerHTML='<b>'+ 'ABC'[i]+'</b>'+label;
   button.setAttribute('aria-pressed','false');
   button.onclick=()=>{
    if(passed)return;
    choice=i;$('feedback').textContent='';
    [...$('answers').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
   };
   $('answers').append(button);
  });
  update();
 }
 function check(correct,extra=''){
  stop();item().tries++;
  const task=tasks[state.current];
  $('feedback').textContent=extra+(correct?'Correct. '+task[6]:'Try again. '+task[5]);
  if(correct){
   item().done=true;passed=true;$('submit-task').textContent='Next challenge →';
  }
  update();
 }
 $('submit-task').onclick=()=>{
  const task=tasks[state.current];
  if(passed){show((state.current+1)%tasks.length);$('problem-title').scrollIntoView({block:'center'});return;}
  if(task[3]){
   if(choice<0){$('feedback').textContent='Choose an answer first.';return;}
   check(choice===task[4]);return;
  }
  $('feedback').textContent='Running SQL…';
  $('submit-task').disabled=true;
  const fail=()=>{stop();$('feedback').textContent='Unable to run this query. Try a shorter SELECT statement or reload.';};
  try{
   worker=new Worker('../../assets/js/practice-worker.js?v=1');
   worker.onerror=fail;
   timer=setTimeout(fail,6000);
   worker.onmessage=({data})=>{
    if(data.error){stop();$('feedback').textContent=data.error;return;}
    check(data.ok,'Your result: '+data.output+'\n');
   };
   worker.postMessage({sql:$('query').value,expected:task[7]});
  }catch{fail();}
 };
 $('tip').onclick=()=>{$('feedback').textContent=tasks[state.current][passed?6:5];};
 $('later').onclick=()=>{item().saved=!item().saved;update();};
 $('history').onclick=$('my-space').onclick=()=>{
  $('records').replaceChildren();
  tasks.forEach(([title],index)=>{
   const r=state.records[index];if(!r?.tries&&!r?.saved)return;
   const button=document.createElement('button');
   button.textContent=title+' · '+(r.saved?'Saved · ':'')+(r.done?'Solved':'Practice')+' · Attempts: '+r.tries;
   button.onclick=()=>{$('journal').close();show(index);$('problem-title').scrollIntoView({block:'center'});};
   $('records').append(button);
  });
  if(!$('records').children.length)$('records').textContent='Your saved challenges and attempts will appear here. Choose Save on any exercise to keep it for later.';
  $('journal').showModal();
 };
 $('close-space').onclick=()=>$('journal').close();
 show(state.current);
})();
