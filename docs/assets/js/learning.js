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
    ['Filter rows with WHERE','A shop records payments of €20 paid, €12 cancelled and €30 paid. Which amounts actually came in?', "SELECT amount FROM payments\nWHERE status = 'paid';",'You get 20 and 30. WHERE tests each row before it enters the result. Now find completed events in the SQL Lab.','sql-007'],
    ['Count unique IDs','A log contains customer IDs 7, 7 and 9. How many different customers visited?', 'SELECT COUNT(DISTINCT customer_id)\nFROM visits;', 'The result is 2. COUNT(*) would count all three visits. Now count unique orders.','sql-008'],
    ['Add up each group','Three payments arrived. May had €20 and €30, June had €10. How much came in each month?', 'SELECT month, SUM(amount)\nFROM payments\nGROUP BY month;', 'May totals €50 and June totals €10. GROUP BY produces one row per month. Now total quantities per product.','sql-009'],
    ['Calculate a value for each row','A line contains three items at €10 each. The discount for the whole line is €4.', 'SELECT line_id, units * price - discount\nFROM sales;', 'The result is €26. Subtract the discount once per line. Now include refunds as well.','sql-010'],
    ['Find missing dates','An open support ticket has no closing date. How can you find it?', 'SELECT ticket_id FROM tickets\nWHERE closed_at IS NULL;', 'IS NULL keeps tickets with no recorded closing date. An equality comparison with NULL cannot do this. Now find active prices.','sql-011'],
    ['Keep unmatched rows with LEFT JOIN','Mia has no orders. Leo has two. Show customers with their own orders, including customers who have none.', 'SELECT c.name, o.id\nFROM customers c LEFT JOIN orders o\n  ON o.customer_id = c.id;', 'Mia appears once with NULL and Leo twice. CROSS JOIN would pair both customers with both orders. Now practise matching rows.','joins']
  ];
  function library(){
    const host=$('guides');
    host.replaceChildren();
    const search=$('find-material').value.trim().toLowerCase();
    const saved=new URLSearchParams(location.search).get('lesson');
    guides.forEach(([title,body,code,result,id],index)=>{
      if(![title,body,code].join(' ').toLowerCase().includes(search))return;
      const item=make('details','');
      const heading=make('summary','');
      heading.append(make('small','Lesson '+(index+1)),make('strong',title));
      const lab=id.startsWith('sql-');
      const target=(lab?'sql-lab.html?task=':'assessment.html?course=')+id+'&from=lessons';
      item.append(heading,make('p',body),make('pre',code),make('p',result),link(lab?'Try this in SQL Lab':'Practise SQL joins',target));
      item.open=search?host.childElementCount===0:id===(saved||'sql-007');
      host.append(item);
    });
    if(!host.children.length)host.textContent='Try WHERE, COUNT, GROUP BY or JOIN.';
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
      ['Review SQL for '+subjects[a][0],'academy.html?lesson='+({analytics:'sql-009',engineering:'sql-008',sql:'sql-007'})[a]+'#library'],
      ['Practise '+subjects[a][0],set(a)],
      ['Solve a related SQL task','sql-lab.html?task='+subjects[a][3]],
      ['Practise '+subjects[b][0],set(b)],
      ['Consolidate '+subjects[c][0],set(c)],
      ['Brief your manager','academy.html#desk/'+subjects[a][4]],
      ['Retake the diagnostic','assessment.html?course=diagnostic']
    ];
    work.forEach(([text,url],i)=>{
      const row=make('div','','plan-row'),day=new Date(data.date);
      day.setDate(day.getDate()+i);
      const check=make('input','');
      check.type='checkbox';
      check.checked=!!data.done[i];
      check.setAttribute('aria-label','Complete '+text);
      check.onchange=()=>store.change(d=>{d.plan.done[i]=check.checked});
      const action=link(text,url);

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
