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
  const cases={
    retail:{
      files:['Sales deck · June bookings','Finance close · Settled orders'],
      reports:['May €1,000 → June €1,150. The sales slide says +15%. This export includes all checkouts.','May €1,000 → June €850. Order 5 was cancelled. The €300 was never collected.'],
      ask:'Can we spend the extra €200?',context:'The agency needs approval by noon. We can hold the slot for a day. Cash is down €150 from May and we still have no margin data.',
      summary:'Correction for the directors: June bookings were €1,150, but paid sales were €850 versus €1,000 in May. Paid sales fell 15%.',
      options:[
        ['Hold the €200 increase','Hold the agency slot for one day while Finance checks margin.', 'Monday · Mark will reconcile cancellations before the next deck. The €200 remains uncommitted.'],
        ['Run a €50 pilot','Use a quarter of the proposed increase. Track paid sales after cancellations.', 'I corrected the slide and signed off €50.','Monday · The agency reserved €50. Mark will compare paid margin with the pilot cost. €150 is still available.'],
        ['Release the full €200','The full increase would be committed before margin is known.', 'I’m holding approval. A fall in paid sales makes that commitment hard to justify.','Monday · Finance returned the request for a margin forecast. No new spend was approved.']
      ]},
    finance:{
      files:['Collections inbox · Account count','Credit exposure · Ageing report'],
      reports:['Retail has two invoices over 30 days late. SME has one. We have one call team.','SME €900 overdue, Retail €250. One SME invoice accounts for most of our exposure.'],
      ask:'Are all balances collectible?',context:'The SME account has an open dispute. We can verify it before calling, or use the available shift to contact both retail customers.',
      summary:'€1,150 is over 30 days late. SME owes €900 on one invoice and Retail owes €250 on two. The SME dispute may delay collection.',
      options:[
        ['Verify SME first','Prioritise the largest balance. Retail waits one day.','Monday · Erik owns the dispute check. €900 is under review and €250 stays in the queue.'],
        ['Call Retail first','Reach two accounts today while the dispute is open.','I assigned both retail calls to the team.','Monday · €250 has been contacted. The €900 case is still pending with Credit Risk.']
      ]},
    cargo:{
      files:['Scanner log · Retry audit','Dispatch register · Parcel reconciliation'],
      reports:['Event B arrived twice. Removing that retry still leaves multiple scans for one parcel.','Four delivery scans refer to two parcels. Distinct event IDs alone overstate deliveries.'],
      ask:'Can we replace the client metric?',context:'The client counts parcels. Operations still needs every scan for incident review. Deleting the raw records would break the audit trail.',
      summary:'Report two delivered parcels from four scans. A retried event and a second valid scan explain the gap. Retain the raw log.',
      options:[
        ['Publish corrected parcel count','Count unique parcels in the client report and preserve the raw scans.','Monday · Ana will alert on duplicate event IDs. The client sees 2 deliveries and Operations retains 4 scans.'],
        ['Delay publication for audit','Keep the client dashboard on hold while Dispatch reconciles the log.','I notified the client that the KPI is pending.','Monday · Ana will verify both parcels against manifests. The refresh is one day late.']
      ]},
    growth:{
      files:['Campaign recap · Order volume','Channel spend · Acquisition costs'],
      reports:['Search drove 40 orders and Social drove 20. This report omits spend.','Search spent €1,000 for 40 orders. Social spent €300 for 20. Social costs €10 less per order.'],
      ask:'Will the lower cost hold at scale?',context:'We can move €150 this week. Social has a smaller audience and the attribution windows differ. A pilot needs a margin guardrail.',
      summary:'Acquisition cost is €25 on Search and €15 on Social. Social has half the order volume, so its current cost may not hold at scale.',
      options:[
        ['Move €150 as a pilot','Compare incremental margin using one attribution window.','Monday · Oliver will track margin. At historical rates €150 buys 10 Social orders versus 6 Search orders. This is a forecast.'],
        ['Keep the current mix','Wait for comparable attribution before moving spend.','I left both channel budgets unchanged.','Monday · Oliver will rerun the analysis on a common seven-day window. No funds moved.']
      ]}
  };
  const models={
    retail:['Contribution margin on extra paid sales',5,80,40,v=>
      'At '+v+'% margin, the €50 pilot needs €'+(5000/v).toFixed(2)+' in additional paid sales to break even. The full €200 needs €'+(20000/v).toFixed(2)+'.'],
    finance:['Chance of collecting the disputed SME invoice',0,100,25,v=>
      'At '+v+'%, the expected recovery is €'+9*v+' for SME versus €200 for Retail if 80% of €250 is recovered. '+(9*v>200?'SME':'Retail')+' has the higher expected recovery.'],
    cargo:['Expected daily parcel volume',100,5000,1000,v=>
      'At '+v+' parcels per day, counting scans at the sample ratio would report '+2*v+' deliveries. That is '+v+' excess deliveries if the incident repeats.'],
    growth:['Social acquisition cost after scaling (€)',10,50,20,v=>
      'At €'+v+' per order, €150 buys an estimated '+(150/v).toFixed(1)+' Social orders versus 6 on Search. '+(v<25?'Social still leads on volume.':v===25?'Both channels break even on order volume.':'Search now leads on volume.')]
  };
  function outcome(work){
    const option=cases[role.id].options[work.choice||0];
    return (option[3]?option[2]:stories[role.id].decision)+' '+option.at(-1);
  }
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
    $('reply').textContent=complete&&step===2?role.manager.split(' · ')[0]+' · Friday, 11:15\n'+outcome(state):'';
    $('handover').hidden=!complete||step!==2;
    $('handover').textContent='Your note stays in this browser. The simulated reply follows the recommendation you selected.';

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
  const workerUrl=new URL('office-worker.js?v=3',document.currentScript.src);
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
    const checks=(state.methods||[]).filter(mode=>mode==='SQL').length;
    return 'Week in review · '+checks+' SQL investigations · '+(2-checks)+' team reports · Decision sent.';
  }
  function showStep(index){
    cancel();
    step=index;
    const state=saved(role.id);
    const complete=state.completed>step;
    const task=role.tasks[step];
    conversation(state,complete);
    $('subject').textContent=task?task[0]:'Brief your manager';
    const info=cases[role.id];
    $('message').textContent=task?(complete?task[4]:'Review the attached report and share it with '+(step?role.peer:role.manager).split(' · ')[0]+', or open the source records to check the figures yourself.'):'Review the attached summary. Ask your colleague about the trade-off, choose a recommendation and send it. Your personal note is optional.';
    if(task){
      $('report').replaceChildren(el('b',info.files[step]),el('p',info.reports[step]));
      $('forward').hidden=complete;
      $('forward').textContent='Share report with '+(step?role.peer:role.manager).split(' · ')[0]+' →';
      $('analysis').hidden=complete?state.methods?.[step]==='Team report':!state.queries[step];
      $('inspect').hidden=complete;
      $('inspect').textContent=$('analysis').hidden?'Investigate with SQL':'Close SQL editor';
      $('task-spec').textContent=task[1];
    }else{
      const [name,min,max,base,forecast]=models[role.id];
      $('scenario').open=state.assumption!=null;
      $('assumption-name').textContent=name;
      Object.assign($('assumption'),{min,max,value:state.assumption??base,disabled:complete});
      $('projection').textContent=forecast(Number($('assumption').value));
      $('assumption').oninput=()=>{
        const value=Number($('assumption').value);
        $('projection').textContent=forecast(value);
        update(s=>{s.assumption=value});
      };
      $('consult').textContent='Ask '+role.peer.split(' · ')[0]+' · '+info.ask;
      $('context').hidden=!state.consulted;
      $('context').textContent=role.peer+' — '+info.context;
      $('attachment').textContent='Attached automatically · '+info.summary;
      $('decision').replaceChildren(new Option('Choose a recommendation',''),...info.options.map((o,i)=>new Option(o[0],String(i))));
      $('decision').value=String(state.choice??(complete?0:''));
      $('decision').disabled=complete;
      $('tradeoff').textContent=info.options[$('decision').value]?.[1]||'';
    }
    $('schema').parentElement.open=true;
    $('investigate').hidden=!task;
    $('briefing').hidden=!!task;
    $('output').replaceChildren();
    $('tip').hidden=true;
    $('manager').textContent=complete?(task?'Shared with the team.':review(state)):'';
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
  const spec=el('p','');
  spec.id='task-spec';
  $('analysis').prepend(spec);
  $('inspect').onclick=()=>{
    $('analysis').hidden=!$('analysis').hidden;
    $('inspect').textContent=$('analysis').hidden?'Investigate with SQL':'Close SQL editor';
  };
  $('forward').onclick=()=>{
    cancel();
    update(s=>{s.methods ||= [];s.methods[step]='Team report';s.completed=step+1});
    store.change(store.activity);
    showStep(step);
    $('next-mail').focus();
  };
  $('download-data').onclick=()=>{
    const a=el('a','');
    a.href=URL.createObjectURL(new Blob([[role.columns,...role.rows].map(row=>row.join(',')).join('\n')],{type:'text/csv'}));
    a.download=role.table+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  $('consult').onclick=()=>{update(s=>{s.consulted=true});$('context').hidden=false};
  $('decision').onchange=()=>{
    const choice=$('decision').value;
    $('tradeoff').textContent=cases[role.id].options[choice]?.[1]||'';
    $('manager').textContent='';
    update(s=>{s.choice=choice});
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
      update(s=>{s.methods ||= [];s.methods[step]='SQL';s.queries[step]=query;s.completed=Math.max(s.completed,step+1)});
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
    if(!$('decision').value){
      $('manager').textContent='Choose what you recommend above. The figures are already attached.';
      $('decision').focus();
      return;
    }
    update(s=>{s.memo=memo;s.choice=Number($('decision').value);s.completed=3});
    store.change(store.activity);
    showStep(2);
    $('reply').scrollIntoView({block:'center'});

  };
  $('portfolio').onclick=()=>{
    const state=saved(role.id);
    const report=['ProDelta Academy · Fictional workplace simulation',role.company+' · '+role.role,
      review(state),'Practice dataset',role.columns.join(', '),...role.rows.map(row=>row.join(', ')),
      ...role.tasks.map((t,i)=>[t[0],t[1],state.methods?.[i]==='Team report'?cases[role.id].files[i]:state.queries[i],t[4]].join('\n')),
      'Brief',cases[role.id].summary,'My recommendation',cases[role.id].options[state.choice||0][0],state.memo,state.assumption==null?'':'Scenario estimate · '+models[role.id][4](state.assumption),'Simulated management decision',outcome(state),'Example for comparison',role.example].join('\n\n');
    const a=el('a','');
    a.href=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
    a.download=role.id+'-practice-report.txt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
})();
