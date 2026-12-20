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
  const examples=[
    ['sql-007','WHERE','Which payments cleared?', "SELECT amount FROM payments\nWHERE status = 'paid'", "WHERE keeps the rows that pass your filter. Replace paid with cancelled to find the amount missing from the bank statement."],
    ['sql-008','DISTINCT','How many customers paid?', "SELECT COUNT(DISTINCT customer_id) AS customers\nFROM payments WHERE status = 'paid'",'Remove DISTINCT. The same customer paid twice, so counting rows overstates the number of people.'],
    ['sql-009','GROUP BY','What was collected each month?', "SELECT month, SUM(amount) AS total\nFROM payments WHERE status = 'paid'\nGROUP BY month", 'Remove the WHERE line. June now includes a cancelled payment. GROUP BY still gives one total per month.'],
    ['sql-010','Expressions','How much remains after fees?', 'SELECT amount, amount - 2 AS net\nFROM payments WHERE status = \'paid\'', 'Replace the fixed fee of 2 with amount * 0.05. Compare how the two fees affect smaller payments.'],
    ['sql-011','IS NULL','Which payments have no receipt?', 'SELECT id, status FROM payments\nWHERE receipt IS NULL', 'Try = NULL instead of IS NULL. SQL treats a comparison with an unknown value as unknown, so the filter returns no rows.'],
    ['joins','LEFT JOIN','Who has no payments?', 'SELECT c.name, p.id FROM customers c\nLEFT JOIN payments p ON p.customer_id = c.id', 'Switch LEFT JOIN to INNER JOIN. Mia disappears because she has no payments. Then try CROSS JOIN without the ON condition to see every possible pairing.']
  ];
  const payments={table:'payments',columns:['id','month','customer_id','amount','status','receipt'],rows:[[1,'May',1,20,'paid','A'],[2,'June',1,30,'paid','B'],[3,'June',2,12,'cancelled',null],[4,'June',2,40,'paid','C']]};
  const customers={table:'customers',columns:['id','name'],rows:[[1,'Leo'],[2,'Eva'],[3,'Mia']]};
  function showRows(host,columns,rows){
    const table=make('table','');
    for(const [i,row] of [columns,...rows].entries()){
      const tr=table.insertRow();
      for(const value of row)tr.append(make(i?'td':'th',String(value??'NULL')));
    }
    host.append(table);
  }
  let runner,timeout;
  const workerURL=new URL('office-worker.js?v=3',document.currentScript.src);
  function stop(){
    runner?.terminate();clearTimeout(timeout);
    $('example-run').disabled=false;
  }
  function library(){
    const id=new URLSearchParams(location.search).get('lesson');
    const active=examples.find(row=>row[0]===id)||examples[0];
    const list=$('example-list');
    list.replaceChildren();
    for(const row of examples){
      const button=make('button',row[1],row===active?'btn':'sub');
      button.setAttribute('aria-pressed',String(row===active));
      button.onclick=()=>{
        const url=new URL(location.href);
        url.searchParams.set('lesson',row[0]);
        history.replaceState(history.state,'',url);
        library();
      };
      list.append(button);
    }
    stop();
    const [key,,title,query,change]=active;
    const output=$('example-output'),source=$('example-data');
    $('example-title').textContent=title;
    $('example-query').value=query;
    $('example-change').textContent=change;
    source.replaceChildren();
    for(const item of key==='joins'?[customers,payments]:[payments]){
      source.append(make('b',item.table));
      showRows(source,item.columns,item.rows);
    }
    $('example-reset').onclick=library;
    $('example-run').onclick=()=>{
      stop();
      runner=new Worker(workerURL);
      $('example-run').disabled=true;
      output.textContent='Running…';
      timeout=setTimeout(()=>{stop();output.textContent='Query took too long. Simplify it and run again.'},8000);
      runner.onerror=()=>{stop();output.textContent='Could not load SQLite. Reload this page.'};
      runner.onmessage=({data})=>{
        stop();
        if(data.error){output.textContent=data.error;return}
        output.replaceChildren(make('b',data.values.length?'Result · up to 30 rows':'No matching rows'));
        if(data.values.length)showRows(output,data.columns,data.values);
      };
      runner.postMessage({...payments,extra:key==='joins'?customers:null,preview:true,query:$('example-query').value});
    };
    $('example-run').click();
  }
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
    const data=store.read();
    let event=window.academyCatalog.roundAt();
    const expired=event.open&&data.starts?.[event.id]<=Date.now()&&data.rounds?.[event.id]==null;
    if(expired||data.rounds?.[event.id]!=null)event=window.academyCatalog.roundAt(event.end);
    const format=t=>new Date(t).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'});
    const score=data.rounds?.[event.id],started=data.starts?.[event.id];
    const late=started && started<=Date.now();
    $('round-status').textContent=score!=null?'Your score · '+score+'/10':event.open?(late?'Attempt expired':'Open now'):expired?'Time expired · Next round':'Next round';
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
    const history=$('round-history');
    const ids=Object.keys(data.rounds||{}).sort().reverse();
    $('private-results').hidden=!ids.length;
    if(history.dataset.snapshot!==JSON.stringify(data.rounds||{})){
      history.dataset.snapshot=JSON.stringify(data.rounds||{});
      history.replaceChildren();
      for(const id of ids){
        const points=data.rounds[id];
        const body='Please list my score for '+id+' ('+points+'/10) on the public weekly board. My public nickname is [replace with nickname].';
        const request=link('Request publication by email','mailto:murad.khalilov.data@gmail.com?subject=ProDelta%20weekly%20score&body='+encodeURIComponent(body));
        history.append(make('p',id+' · '+points+'/10'),request);
      }
    }
    if(!$('round-results').dataset.loaded)loadBoard();
  }
  async function loadBoard(){
    const board=$('round-results');
    board.dataset.loaded='true';
    board.textContent='Loading standings…';
    try{
      const response=await fetch('standings.json',{cache:'no-store'});
      if(!response.ok)throw Error();
      const scores=(await response.json()).filter(row=>/^\d{4}-\d{2}-\d{2}$/.test(row.week)&&typeof row.nickname==='string'&&Number.isInteger(row.score)&&row.score>=0&&row.score<=10);
      scores.sort((a,b)=>b.week.localeCompare(a.week)||b.score-a.score);
      board.replaceChildren();
      if(!scores.length)board.textContent='No published scores yet. Complete a round to request a place on the board.';
      for(const week of new Set(scores.map(row=>row.week))){
        board.append(make('h3','Week of '+week));
        const list=make('ol','');
        let previous,rank;
        scores.filter(row=>row.week===week).forEach(({score,nickname},i)=>{
          if(score!==previous)rank=i+1;
          previous=score;
          const item=make('li',nickname+' · '+score+'/10');
          item.value=rank;
          list.append(item);
        });
        board.append(list);
      }
    }catch{
      board.textContent='Standings could not load. ';
      const retry=make('button','Retry','sub');
      retry.onclick=loadBoard;
      board.append(retry);
    }
  }
  window.showLearning=key=>({plan,library,game,round})[key]();
  setInterval(()=>{if(!document.querySelector('[data-page=round]').hidden)round()},30000);
})();
