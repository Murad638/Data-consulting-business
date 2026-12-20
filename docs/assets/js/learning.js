'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const store=window.academyProgress;
  const make=(tag,text,cls='')=>{
    const el=document.createElement(tag);
    el.textContent=text;
    el.className=cls;
    return el;
  };
  function link(label,url){
    const a=make('a',label+' →','sub');
    a.href=url;
    return a;
  }
  const guides=[
    ['SQL','Sales by channel','Filter before grouping. In the orders CSV, order 103 was cancelled. Including it inflates Web revenue by €70.',"SELECT channel, SUM(amount) AS sales\nFROM orders WHERE status = 'paid'\nGROUP BY channel;",'Store €40 · Web €100. Total paid revenue is €140.','basics'],
    ['SQL','Joins without duplicate revenue','One order worth €80 has three items. Joining its header to items repeats €80 three times. Aggregate the item rows first.','WITH items AS (SELECT order_id, COUNT(*) AS n\n FROM order_lines GROUP BY order_id)\nSELECT o.order_id, o.amount, i.n FROM orders o\nLEFT JOIN items i ON i.order_id=o.order_id;', 'One row with €80 and three items. Check row counts before summing.','joins'],
    ['Data engineering','Reliable data contracts','Specify grain, required columns, units and delivery time. An order extract must have one row per order ID. Test duplicates before publishing.', 'SELECT order_id, COUNT(*) FROM orders\nGROUP BY order_id HAVING COUNT(*) > 1;', 'An empty result passes this uniqueness check. Test missing IDs separately.','contracts'],
    ['Business analytics','KPI formula sheet','Revenue is €800 and cost is €500. Margin and markup use different bases.','Profit = 800 − 500 = €300\nMargin = 300 / 800 = 37.5%\nMarkup = 300 / 500 = 60%', 'Use margin for the share of sales retained and markup for the increase over cost.','kpi'],
    ['Power BI','DAX measures in filter context','Import the practice CSV as orders. Create a measure so channel slicers change the total.', 'Paid sales = CALCULATE(\n SUM(orders[amount]), orders[status] = "paid"\n)', 'Select Web for €100. Clear the channel filter for €140.','kpi'],
    ['Python','Group an export with pandas','Read the practice CSV and keep only paid transactions before calculating totals.',"import pandas as pd\ndf = pd.read_csv('practice-orders.csv')\npaid = df[df.status == 'paid']\nprint(paid.groupby('channel').amount.sum())", 'Compare the two channel totals with the SQL example. Both methods should give €140 overall.','applied'],
    ['Interviews','Explain an unexpected increase','Your manager asks why revenue jumped after a reporting change. First establish whether transactions changed or the report counted them twice.', 'Compare order counts and unique IDs.\nTrace one affected order.\nReconcile before and after the join.', 'Example answer — I traced a repeated order to a new join. After grouping the items first, revenue matched Finance. I added a daily reconciliation.','sql-interview'],
    ['Data engineering','Normalisation and history','A customer moves in March. January orders must still show the original delivery city. Joining the customer’s current address rewrites history.', 'customers(customer_id, current_city)\norders(order_id, customer_id, delivery_city)', 'Keep the delivery city from the sale or join a versioned address as of that day.','normal']
  ];
  function library(){
    const host=$('guides');
    host.replaceChildren();
    for(const [area,title,body,code,result,id] of guides){
      if(![area,title,body,code].join(' ').toLowerCase().includes($('find-material').value.trim().toLowerCase()))continue;
      const item=make('details','');
      const heading=make('summary','');
      heading.append(make('small',area),make('strong',title));
      item.append(heading,make('p',body),make('pre',code),make('p',result),link('Practise this skill','assessment.html?course='+id));
      host.append(item);
    }
    if(!host.children.length)host.textContent='Try searching SQL, pandas, margin or interviews.';
  }
  $('find-material').oninput=library;
  const subjects={
    sql:['SQL','basics','windows','sql-026','retail'],
    engineering:['Data engineering','model','contracts','sql-001','cargo'],
    analytics:['Business analytics','kpi','case','sql-008','growth']
  };
  function plan(){
    const data=store.read().plan,host=$('plan-details');
    host.replaceChildren();
    if(!data){
      host.append(make('p','Take the free 15-question diagnostic. Your lowest-scoring subject gets the first three days. Each task links directly to the material.'));
      return;
    }
    $('diagnose').textContent='Retake diagnostic and rebuild plan →';
    const order=Object.keys(subjects).sort((a,b)=>data.scores[a]-data.scores[b]);
    const [a,b,c]=order;
    const set=t=>'assessment.html?course='+subjects[t][data.scores[t]<4?1:2];
    host.append(make('p',order.map(t=>subjects[t][0]+' '+data.scores[t]+'/5').join('   ·   ')),
      make('h2',data.scores[a]===5?'Stretch your skills':'Focus on '+subjects[a][0]));
    const work=[
      ['Review '+subjects[a][0]+' examples','academy.html#library',a],
      ['Practise '+subjects[a][0],set(a)],
      ['Solve a related SQL task','sql-lab.html?task='+subjects[a][3]],
      ['Practise '+subjects[b][0],set(b)],
      ['Consolidate '+subjects[c][0],set(c)],
      ['Brief your manager','academy.html#desk/'+subjects[a][4]],
      ['Retake the diagnostic','assessment.html?course=diagnostic']
    ];
    work.forEach(([text,url,guide],i)=>{
      const row=make('div','','plan-row'),day=new Date(data.date);
      day.setDate(day.getDate()+i);
      const check=make('input','');
      check.type='checkbox';
      check.checked=!!data.done[i];
      check.setAttribute('aria-label','Complete '+text);
      check.onchange=()=>store.change(d=>{d.plan.done[i]=check.checked});
      const action=link(text,url);
      if(guide)action.onclick=()=>{$('find-material').value=subjects[guide][0]};
      row.append(check,make('small',day.toLocaleDateString('en-GB',{month:'short',day:'numeric'})),action);
      host.append(row);
    });
  }
  const terms=[
    ['Grain','What a single row represents.'],['Churn','Share of the starting customer base lost in a period.'],
    ['Foreign key','A column or group of columns referencing a key in another table.'],['Idempotency','Running the same operation twice leaves the same state as running it once.'],
    ['Gross margin','Gross profit divided by revenue.'],['Cardinality','The number of distinct values in a column in a data profile.'],
    ['Window function','A calculation over related rows that preserves each input row.'],['Cohort','A group of users sharing a starting event or period.'],
    ['Data contract','An agreement defining the structure and quality of a data delivery.'],['Conversion rate','Share of eligible visits that lead to a desired action.']
  ];
  const shuffle=items=>{
    const copy=items.slice();
    for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
    return copy;
  };
  let deck,turn,points;
  function play(){
    const pair=deck[turn];
    $('game-next').hidden=true;
    $('game-score').textContent='Term '+(turn+1)+' of 5 · '+points+' points · Best '+(store.read().best||0)+'/5';
    $('definition').textContent=pair[1];
    $('terms').replaceChildren();
    $('game-feedback').textContent='';
    for(const option of shuffle([pair,...shuffle(terms.filter(t=>t!==pair)).slice(0,2)])){
      const answer=make('button',option[0],'choice');
      answer.onclick=()=>{
        for(const b of $('terms').children)b.disabled=true;
        if(option===pair)points++;
        $('game-feedback').textContent=(option===pair?'Correct. ':'The answer is '+pair[0]+'. ')+points+' / 5 points';
        if(turn===4)store.change(d=>{d.best=Math.max(d.best||0,points)});
        $('game-next').textContent=turn===4?'Play again':'Next term →';
        $('game-next').hidden=false;
      };
      $('terms').append(answer);
    }
  }
  function game(){deck=shuffle(terms);turn=points=0;play()}
  $('game-next').onclick=()=>{if(++turn===5)game();else play()};
  function round(){
    const event=window.academyCatalog.roundAt(),data=store.read();
    const format=t=>new Date(t).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'});
    const score=data.rounds?.[event.id],started=data.starts?.[event.id];
    const late=started && started<=Date.now();
    $('round-status').textContent=score!=null?'Your score · '+score+'/10':event.open?(late?'Attempt expired':'Open now'):'Next round';
    $('round-time').textContent='Your local time · '+format(event.start)+' – '+format(event.end);
    $('enter-round').hidden=!event.open||score!=null||!!late;
    $('enter-round').href='assessment.html?round='+event.id;
    $('enter-round').textContent=started?'Resume interview →':'Start interview →';
    $('calendar').onclick=()=>{
      const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
      const text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ProDelta//Academy//EN','BEGIN:VEVENT','UID:'+event.id+'@prodelta.ee','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(event.start),'DTEND:'+stamp(event.start+900000),'SUMMARY:ProDelta technical mock interview','URL:'+location.href,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
      const a=link('Event',URL.createObjectURL(new Blob([text],{type:'text/calendar'})));
      a.download='ProDelta-'+event.id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    };
    const board=$('round-results');
    board.replaceChildren();
    const ids=[...new Set([event.id,...Object.keys(data.rounds||{}),...Object.keys(data.rivals||{})])].sort().reverse();
    for(const id of ids){
      const own=data.rounds?.[id];
      const entries=[...(data.rivals?.[id]||[])];
      if(own==null&&!entries.length)continue;
      board.append(make('b','Round · '+id));
      if(own!=null){
        board.append(make('p','Your code · PD-'+id+'-'+own));
        entries.push({name:'You',points:own});
      }
      const list=make('ol','');
      entries.sort((a,b)=>b.points-a.points).forEach(item=>list.append(make('li',item.name+' · '+item.points+'/10')));
      board.append(list);
    }
  }
  $('round-import').onsubmit=e=>{
    e.preventDefault();
    const form=e.target,name=form.elements[0].value.trim(),match=/^PD-(\d{4}-\d\d-\d\d)-(10|[0-9])$/.exec(form.elements[1].value.trim());
    if(!name||name.toLowerCase()==='you'||!match||store.read().rounds?.[match[1]]==null){
      $('import-status').textContent='Use a friend’s name and a code from a round you completed.';return;
    }
    store.change(d=>{
      d.rivals ||= {};
      const id=match[1];
      d.rivals[id]=[...(d.rivals[id]||[]).filter(r=>r.name!==name),{name,points:Number(match[2])}];
    });
    $('import-status').textContent='Score added to this browser.';
    form.reset();round();
  };
  window.showLearning=key=>({plan,library,game,round})[key]();
  setInterval(()=>{if(!document.querySelector('[data-page=round]').hidden)round()},30000);
})();
