'use strict';
(() => {
  const roles=[
    {
      id:'retail',company:'Nordic Retail',role:'Junior Data Analyst',sector:'E-commerce',
      manager:'Liis · Sales lead',peer:'Mark · Finance',
      intro:'Reconcile a sales report after Finance spots a cancelled order.',
      table:'orders',columns:['id','month','channel','amount','status'],
      rows:[[1,'May','Web',600,'paid'],[2,'May','Store',400,'paid'],[3,'June','Web',350,'paid'],[4,'June','Store',500,'paid'],[5,'June','Web',300,'cancelled']],
      alternate:[[6,'June','Web',100,'paid'],[7,'May','Web',80,'paid'],[8,'May','Web',90,'cancelled']],
      tasks:[
        ['Check the sales headline','The dashboard says sales grew. Send me total order value by month including all statuses. Return month and total, sorted by month alphabetically.',
         'SELECT month,SUM(amount) FROM orders GROUP BY month ORDER BY month','Group by month before summing the amount.','June shows €1,150 against €1,000 in May. That headline includes cancellations.'],
        ['A cancellation just came in','Send Mark two columns and one row per month. First show the month, then the total amount customers paid. Include only rows with status = \'paid\'. Sort alphabetically, June before May.',
         "SELECT month,SUM(amount) FROM orders WHERE status='paid' GROUP BY month ORDER BY month","Filter to status = 'paid' before grouping.",'June paid revenue was €850. The apparent €150 increase becomes a €150 decrease.']
      ],
      evidence:[1150,850],brief:'Compare reported and paid June revenue. What should we change before reporting growth?',
      example:'June showed €1,150 but only €850 was paid, down 15% from May. I recommend filtering the sales KPI to paid orders and tracking cancellations separately.'
    },
    {
      id:'finance',company:'Baltic Finance',role:'BI Analyst',sector:'Finance',
      manager:'Helena · Portfolio lead',peer:'Erik · Credit risk',
      intro:'Find the exposure hidden by counting invoices instead of their value.',
      table:'invoices',columns:['id','segment','balance','days_late'],
      rows:[[1,'SME',900,44],[2,'SME',100,0],[3,'Retail',100,31],[4,'Retail',150,36],[5,'Retail',800,30]],
      alternate:[[6,'SME',400,55],[7,'Retail',200,0]],
      tasks:[
        ['Prepare the collections queue','Count invoices more than 30 days late for each segment. Return segment and count in alphabetical segment order.',
         'SELECT segment,COUNT(*) FROM invoices WHERE days_late>30 GROUP BY segment ORDER BY segment','Exactly 30 days does not qualify.','Retail has two overdue invoices and SME has one. This counts cases, not money.'],
        ['Check the money at risk','We have time to call only one segment first. Return segment and sum of balances more than 30 days late, largest total first.',
         'SELECT segment,SUM(balance) FROM invoices WHERE days_late>30 GROUP BY segment ORDER BY 2 DESC','Keep the same filter but sum balances and sort descending.','SME has €900 overdue versus €250 for Retail. The segment ranking reverses.']
      ],
      evidence:[900,250],brief:'Compare the two overdue balances and recommend which segment to call first. Mention the limits of this snapshot.',
      example:'SME has €900 overdue versus €250 for Retail. I recommend calling SME first by exposure, then checking payment history before drawing conclusions about default risk.'
    },
    {
      id:'cargo',company:'CargoFlow',role:'Data Engineer',sector:'Logistics',
      manager:'Karl · Platform lead',peer:'Ana · Operations',
      intro:'Trace duplicate delivery scans and rebuild the shipment count.',
      table:'scans',columns:['row_id','parcel','event_id','state'],
      rows:[[1,'P1','A','sent'],[2,'P1','B','delivered'],[3,'P1','B','delivered'],[4,'P2','C','delivered'],[5,'P3','D','sent'],[6,'P2','E','delivered']],
      alternate:[[7,'P3','F','delivered'],[8,'P3','F','delivered']],
      tasks:[
        ['Find replayed events','The scanner retried a batch. Return event_id and row count for IDs appearing more than once, ordered by event_id.',
         'SELECT event_id,COUNT(*) FROM scans GROUP BY event_id HAVING COUNT(*)>1 ORDER BY event_id','Use HAVING to filter groups after counting rows.','Event B appears twice. A second issue remains because one parcel can have different delivery events.'],
        ['Change of reporting grain','Operations counts delivered parcels, even when a parcel has several delivery events. Return one row with the raw delivered row count followed by the unique delivered parcel count.',
         "SELECT COUNT(*),COUNT(DISTINCT parcel) FROM scans WHERE state='delivered'","Filter on state and count distinct parcels, not just distinct event IDs.",'Four delivered rows represent two parcels. Deduplicating event IDs alone still gives three.']
      ],
      evidence:[4,2],brief:'Compare raw delivery rows with distinct parcels. Recommend a repeatable rule and a monitoring check.',
      example:'There are 4 delivered rows for 2 parcels. I recommend counting distinct delivered parcels and alerting on repeated event IDs to catch scanner retries.'
    },
    {
      id:'growth',company:'GrowthLab',role:'Marketing Analyst',sector:'Marketing',
      manager:'Sara · Growth lead',peer:'Oliver · Acquisition',
      intro:'Investigate campaign efficiency when the biggest channel spends more.',
      table:'campaigns',columns:['id','channel','spend','orders'],
      rows:[[1,'Search',600,20],[2,'Search',400,20],[3,'Social',240,12],[4,'Social',60,8]],
      alternate:[[5,'Social',300,10],[6,'Search',500,10]],
      tasks:[
        ['Which channel leads?','We need order volume by channel. Return channel and total orders, highest volume first.',
         'SELECT channel,SUM(orders) FROM campaigns GROUP BY channel ORDER BY 2 DESC','Sum orders by channel before sorting.','Search generated 40 orders versus 20 for Social. Volume ignores acquisition costs.'],
        ['Budget review moved forward','Compare cost per order. Return channel and total spend divided by total orders, lowest cost first. Use decimal division.',
         'SELECT channel,1.0*SUM(spend)/SUM(orders) FROM campaigns GROUP BY channel ORDER BY 2','Multiply the sum of spend by 1.0 before dividing by the sum of orders.','Social costs €15 per order and Search costs €25. Neither number tells us how much extra sales a larger budget will generate.']
      ],
      evidence:[15,25],brief:'Compare both costs per order. Recommend a limited budget test and explain what you would measure.',
      example:'Social costs €15 per order against €25 for Search. I recommend testing a small shift to Social and measuring incremental margin before scaling.'
    }
  ];
  // Messages, decisions and KPIs are fictional. Reveal figures only after the learner reconciles them.
  const stories={
    retail:{
      goal:'Decide whether to increase July ad spend',
      mail:['Morning! I’m about to tell the directors we grew in June. Could you verify both monthly totals before I sign off on the ad budget?',
        'Hold the slides. A supplier cancelled an order after checkout and the dashboard still counts it. What did customers actually pay?',
        'The directors meet in 20 minutes. Can we still claim growth? Write the correction for my slide and recommend what we should track.'],
      kpis:[['June · all orders','€1,150'],['June · paid','€850'],['Paid vs May','−15%']],
      decision:'I’ve replaced the growth headline with the paid figure and paused the budget increase. Mark will split cancellations out of the weekly report.',
      action:'Send revised sales figures'
    },
    finance:{
      goal:'Allocate one collections team before Friday',
      mail:['Our team can call only one customer segment this week. Which queue has the most invoices over 30 days late?',
        'One large account can outweigh ten small ones. Could you rerun that list by overdue balance before we assign the team?',
        'I need a short recommendation for the morning call. Which segment goes first and what should we verify before contacting customers?'],
      kpis:[['Overdue SME','€900'],['Overdue retail','€250'],['Total exposure','€1,150']],
      decision:'We’ll start by checking the SME account history. The queue will show both invoice count and overdue value from now on.',
      action:'Send collection priorities'
    },
    cargo:{
      goal:'Protect the delivery KPI before the client review',
      mail:['Our scanner came back online overnight. I suspect it replayed events. Which event IDs arrived more than once?',
        'Dispatch just told me a driver can scan the same parcel twice with different event IDs. How many parcels really made it to the customer?',
        'The client wants a reliable delivery count. Please explain the discrepancy in plain language and propose a daily monitoring rule.'],
      kpis:[['Delivery scans','4'],['Unique parcels','2'],['Excess scans','2']],
      decision:'I’ve updated the client brief to two parcels. Operations will track repeated event IDs separately from the parcel count.',
      action:'Send pipeline findings'
    },
    growth:{
      goal:'Choose a channel for a small budget test',
      mail:['We have some budget left. Search looks busy, but can you check which channel actually delivered more orders?',
        'The budget meeting moved up. Search spent more too. Please send cost per order by channel so we can compare fairly.',
        'Should we shift the entire budget or run a small test? Give me both unit costs and the metric you’d use to decide whether to scale.'],
      kpis:[['Search / order','€25'],['Social / order','€15'],['Cost gap','€10']],
      decision:'We’ll test a small shift to Social before moving the full budget. The team will compare incremental margin as well as order volume.',
      action:'Send budget recommendation'
    }
  };
  function conversation(state,complete){
    const story=stories[role.id];
    const speaker=step===1?role.peer:role.manager;
    $('who').textContent=speaker[0];
    $('sender').textContent=speaker;
    $('sent').textContent=['Mon · 09:10','Wed · 13:40','Fri · 09:30'][step];
    $('request').textContent=story.mail[step];
    $('objective').textContent=story.goal;
    $('recipient').textContent='To '+role.manager.split(' · ')[0]+' · Your manager';
    $('send-memo').textContent=story.action+' →';
    $('deliver').textContent='Share results with '+speaker.split(' · ')[0]+' →';
    $('people').replaceChildren();
    for(const [who,title] of [[role.manager,'Manager'],[role.peer,'Colleague']]){
      const line=el('div','','person');
      const detail=el('div','');
      detail.append(el('b',who.split(' · ')[0]),el('span',title+' · '+who.split(' · ')[1]));
      line.append(el('span',who[0],'portrait'),detail);
      $('people').append(line);
    }
    $('business').hidden=state.completed<2;
    $('metrics').replaceChildren();
    if(state.completed>=2)for(const [name,value] of story.kpis){
      const metric=el('div','');
      metric.append(el('span',name),el('strong',value));
      $('metrics').append(metric);
    }
    $('reply').hidden=step!==2||!complete;
    $('reply').textContent=role.manager.split(' · ')[0]+' · Friday, 11:15\nThanks for the briefing. '+story.decision;
    $('thread').replaceChildren();
    for(let i=0;i<step;i++){
      const line=el('div','','past');
      line.append(el('b','You · '+['Monday','Wednesday'][i]),el('p',role.tasks[i][4]));
      $('thread').append(line);
    }
  }
  const $=id=>document.getElementById(id);
  const el=(tag,text,cls='')=>{
    const item=document.createElement(tag);
    item.textContent=text;
    item.className=cls;
    return item;
  };
  const store=window.academyProgress;
  const workerUrl=new URL('office-worker.js?v=2',document.currentScript.src);
  let role,step,worker,timer;
  const saved=id=>store.read().offices?.[id] || {completed:0,queries:[],memo:''};
  function update(fn){
    store.change(data=>{
      data.offices ||= {};
      const work=data.offices[role.id] ||= {completed:0,queries:[],memo:''};
      fn(work);
    });
  }
  function table(where,columns,rows){
    const t=el('table','');
    for(const [i,row] of [columns,...rows].entries()){
      const tr=t.insertRow();
      for(const value of row)tr.append(el(i?'td':'th',String(value)));
    }
    $(where).replaceChildren(t);
  }
  function cancel(){
    worker?.terminate();
    clearTimeout(timer);
    worker=null;
  }
  function review(state){
    const first=[0,1].filter(i=>state.attempts?.[i]===1).length;
    return 'Week in review · 2/2 SQL checks passed · '+first+'/2 on the first submission. '+
      (first===2?'Next, explain how you would monitor this metric each week.':'Next, check the row grain and sort order before submitting a query.')+
      '\nBoth comparison figures appear in the brief. Wording is self-reviewed.';
  }
  function showStep(index){
    cancel();
    step=index;
    const state=saved(role.id);
    const complete=state.completed>step;
    const task=role.tasks[step];
    conversation(state,complete);
    $('subject').textContent=task?task[0]:'Brief your manager';
    $('message').textContent=task?task[1]+' '+(complete?'':'Edit the SQL below, run it to preview the rows, then share the results for review.'):role.brief+' Include both figures, a limitation and your recommendation in at least 60 characters.';
    $('schema').parentElement.open=true;
    $('investigate').hidden=!task;
    $('briefing').hidden=!!task;
    $('output').replaceChildren();
    $('tip').hidden=true;
    $('manager').textContent=complete?(task?'Shared with the team. '+task[4]:review(state)+'\n\nExample briefing — '+role.example):'';
    $('next-mail').hidden=!complete||!task;
    $('portfolio').hidden=state.completed!==3;
    $('standing').textContent=state.completed===3?'Brief sent · Week closed':(3-state.completed)+' open requests';
    $('done').value=state.completed;
    $('messages').replaceChildren();
    [...role.tasks.map(t=>t[0]),'Brief your manager'].forEach((label,i)=>{
      const b=el('button',(i<state.completed?'✓ ':['Mon · ','Wed · ','Fri · '][i])+label);
      if(step===i)b.setAttribute('aria-current','step');
      b.disabled=i>state.completed;
      b.onclick=()=>{showStep(i);$('work').scrollIntoView({block:'start'})};
      $('messages').append(b);
    });
    if(task){
      $('schema').textContent='Table · '+role.table;
      table('records',role.columns,role.rows);
      $('query').value=state.queries[step]??'SELECT * FROM '+role.table;
      $('query').readOnly=complete;
      $('deliver').hidden=complete;
      $('tip').textContent=task[3];
    }else{
      $('memo').value=state.memo;
      $('evidence').replaceChildren(...role.tasks.map(t=>el('p',t[4])));
      $('memo').readOnly=complete;
      $('send-memo').hidden=complete;
    }
  }
  window.showOffice=key=>{
    cancel();
    if(key==='office'){
      $('roles').replaceChildren();
      for(const r of roles){
        const card=el('section','','box');
        const count=saved(r.id).completed;
        const row=el('div','','work-actions');
        const open=el('button',count===3?'Review work →':count?'Open inbox →':'Join team →','btn');
        open.dataset.go='desk';
        open.onclick=()=>{window.officeRole=r.id};
        row.append(el('small',count+' / 3 complete'),open);
        const note=el('div','','mail-preview');
        note.append(el('b',r.manager+'  ·  Your manager'),el('p',stories[r.id].mail[0]));
        card.append(el('small',r.sector+' · '+r.company),el('h2',r.role),el('strong',stories[r.id].goal),note,row);
        $('roles').append(card);
      }
    }else{
      role=roles.find(r=>r.id===window.officeRole)||roles[0];
      $('position').textContent=role.sector+' · '+role.role;
      $('employer').textContent=role.company;
      showStep(Math.min(2,saved(role.id).completed));
    }
  };
  $('clue').onclick=()=>{$('tip').hidden=!$('tip').hidden};
  $('next-mail').onclick=()=>{showStep(step+1);$('work').scrollIntoView({block:'start'})};
  $('query').oninput=()=>{cancel();update(s=>{s.queries[step]=$('query').value});$('manager').textContent=''};
  $('memo').oninput=()=>update(s=>{s.memo=$('memo').value});
  function run(submit){
    cancel();
    const query=$('query').value;
    $('manager').textContent='Checking query…';
    $('output').replaceChildren();
    worker=new Worker(workerUrl);
    const fail=text=>{cancel();$('manager').textContent=text};
    timer=setTimeout(()=>fail('Time limit reached. Simplify the query and retry.'),7000);
    worker.onerror=()=>fail('The SQL engine could not start. Reload and retry.');
    worker.onmessage=({data})=>{
      cancel();
      if(submit)update(s=>{s.attempts ||= [0,0];s.attempts[step]++});
      if(data.error)return fail(data.error);
      table('output',data.columns,data.values);
      if(!submit){$('manager').textContent='Query ran. Showing up to 30 rows.';return}
      if(!data.match){
        const paid=role.id==='retail'&&step===1;
        const advice=paid?"Use SUM(amount) with GROUP BY month to combine payments. Filter by status = 'paid' so future cancellations are excluded too.":role.tasks[step][3];
        fail(data.reason+' '+advice);
        $('manager').scrollIntoView({block:'nearest'});
        return;
      }
      update(s=>{s.queries[step]=query;s.completed=Math.max(s.completed,step+1)});
      store.change(store.activity);
      showStep(step);
      table('output',data.columns,data.values);
      $('manager').scrollIntoView({block:'center'});
    };
    worker.postMessage({...role,query,reference:role.tasks[step][2],alternate:role.rows.concat(role.alternate)});
  }
  $('execute').onclick=()=>run(false);
  $('deliver').onclick=()=>run(true);
  $('send-memo').onclick=()=>{
    const memo=$('memo').value.trim();
    const numbers=(memo.match(/\d[\d,]*/g)||[]).map(n=>Number(n.replaceAll(',','')));
    if(!role.evidence.every(v=>numbers.includes(v))||memo.length<60){
      $('manager').textContent='Include both comparison figures as numbers and a recommendation in at least 60 characters.';
      return;
    }
    update(s=>{s.memo=memo;s.completed=3});
    store.change(store.activity);
    showStep(2);
    $('reply').scrollIntoView({block:'center'});

  };
  $('portfolio').onclick=()=>{
    const state=saved(role.id);
    const report=['ProDelta Academy · Fictional workplace simulation',role.company+' · '+role.role,
      review(state),'Practice dataset',role.columns.join(', '),...role.rows.map(row=>row.join(', ')),
      ...role.tasks.map((t,i)=>[t[0],t[1],state.queries[i],t[4]].join('\n')),
      'My recommendation',state.memo,'Simulated management decision',stories[role.id].decision,'Example for comparison',role.example].join('\n\n');
    const a=el('a','');
    a.href=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
    a.download=role.id+'-practice-report.txt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
})();
