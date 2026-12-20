'use strict';
window.portfolio=(()=>{
  const $=id=>document.getElementById('case-'+id);
  const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  const engineURL=new URL('portfolio-worker.js',document.currentScript.src);
  const storage='prodelta-northline-v1';
  const drafts={};
  let key,project,draft,step,worker,timer,busy,ready,temporary=false;
  const labels=['Audit','Reconcile','Model','Brief'];
  const grains={
    customers:'One buyer',products:'One SKU',orders:'One order, including cancellations',
    order_lines:'One product line',refunds:'One credit, possibly several per line',shipments:'One shipped order'
  };
  for(const name of Object.keys(portfolioCases)){
    try{drafts[name]=JSON.parse(localStorage.getItem(storage+name))}catch{temporary=true}
    if(!Array.isArray(drafts[name]?.work)||drafts[name].work.length!==4)
      drafts[name]={step:0,work:Array.from({length:4},()=>({note:'',sql:'',rows:null}))};
  }
  function track(){
    for(const [name,d] of Object.entries(drafts)){
      const count=d.work.filter(w=>w.rows).length;
      const started=d.work.some(w=>w.note||w.sql||w.rows);
      const status=started?count+'/3 checked'+(d.work[3].note?' · Memo drafted':''):'Start project';
      document.querySelectorAll('[data-track="'+name+'"]').forEach(x=>x.textContent=status);
      if(name==='margin'&&started)document.getElementById('start-case').textContent='Continue the deal →';
    }
  }
  function save(){
    draft.step=step;
    try{localStorage.setItem(storage+key,JSON.stringify(draft))}catch{temporary=true}
    $('save').textContent=temporary?'Storage unavailable · Export before leaving':'Saved on this browser';
    track();
  }
  function download(file,name){
    const link=document.createElement('a');
    link.href=URL.createObjectURL(file);
    link.download=name;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  function setBusy(value){
    busy=value;
    for(const b of document.querySelectorAll('#case-tables button,#case-run,#case-check'))b.disabled=value||!ready;
    $('query').readOnly=value&&ready;
    $('next').disabled=value&&ready;
    $('steps').querySelectorAll('button').forEach(b=>b.disabled=value&&ready);
  }
  function stop(){
    clearTimeout(timer);
    worker?.terminate();
    worker=null;
    ready=false;
    setBusy(false);
  }
  function fail(){
    stop();
    $('message').textContent='Data engine stopped. Your draft is intact. ';
    const retry=el('button','Reload tables');
    retry.onclick=build;
    $('message').append(retry);
  }
  function request(data){
    setBusy(true);
    $('message').textContent=data.build?'Preparing 331,093 rows locally…':data.csv?'Preparing CSV…':'Running on all six tables…';
    timer=setTimeout(fail,data.build?60000:15000);
    worker.postMessage(data);
  }
  function table({columns,rows}){
    const t=document.createElement('table');
    const header=t.createTHead().insertRow();
    columns.forEach(c=>header.append(el('th',c)));
    const body=t.createTBody();
    for(const row of rows.slice(0,50)){
      const tr=body.insertRow();
      row.forEach(v=>tr.insertCell().textContent=String(v??'NULL').slice(0,500));
    }
    return t;
  }
  function build(){
    stop();
    try{
      worker=new Worker(engineURL);
      worker.onerror=fail;
      worker.onmessage=({data})=>{
        clearTimeout(timer);
        if(data.counts)ready=true;
        setBusy(false);
        if(data.error){
          if(!ready)return fail();
          $('message').textContent=data.error;
        }else if(data.counts){
          for(const [name,n] of Object.entries(data.counts))$(name).textContent=n.toLocaleString('en-GB')+' rows';
          $('message').textContent='Tables ready. Preview the data or check your solution.';
        }else if(data.csv){
          download(data.file,data.csv+'.csv');
          $('message').textContent='CSV prepared.';
        }else{
          $('output').replaceChildren(table(data));
          $('message').textContent=data.feedback??(data.rows.length>50?'First 50 rows shown.':data.rows.length+' rows returned.');
          if(data.feedback===''){
            draft.work[step].rows=data.rows;
            $('message').textContent='Result matches. Explain what you found before moving on.';
            save();
            progress();
          }
        }
      };
      request({build:true});
    }catch{fail()}
  }
  function progress(){
    $('steps').replaceChildren();
    const evidence=$('evidence').querySelector('div');
    evidence.replaceChildren();
    draft.work.forEach((w,i)=>{
      const b=el('button',(w.rows?'✓ ':i+1+'. ')+labels[i]);
      b.setAttribute('aria-pressed',String(step===i));
      b.disabled=busy&&ready;
      b.onclick=()=>render(i);
      $('steps').append(b);
      if(w.rows)evidence.append(el('b',project.stages[i][0]),el('pre',w.rows.map(r=>r.join(' · ')).join('\n')),el('p',w.note));
    });
    if(!evidence.childElementCount)evidence.textContent='Check a result to pin it here.';
    const complete=draft.work.slice(0,3).every(w=>w.rows&&w.note.trim())&&draft.work[3].note.trim();
    $('export').textContent=complete?'Export portfolio ↓':'Export draft ↓';
    if(step===3)$('next').textContent=$('export').textContent;
  }
  // Keep the sensitivity model separate from the learner's checked SQL.
  function model(){
    const rows=draft.work[2].rows,finance=key==='margin';
    const rate=draft.rate??(finance?5:25);
    $('rate').value=rate;
    $('review').textContent=project.review;
    $('baseline').textContent=rows?(finance?'Assume Q4 partner volumes, refund amounts and costs stay fixed.':'Assume the same share of delivery refund euros can be prevented in each market.'):'Check the Model query to unlock the sensitivity analysis.';
    $('rate').hidden=$('rate-label').hidden=!rows;
    $('impact').textContent='';
    if(!rows)return '';
    const euros=cents=>(cents/100).toLocaleString('en-IE',{style:'currency',currency:'EUR'});
    const label=finance?'Partner price increase':'Delivery refunds avoided';
    $('rate-label').textContent=label+' · '+rate+'%';
    let result;
    if(finance){
      const [, ,gross, ,contribution]=rows.find(r=>r[0]==='Q4'&&r[1]==='Partner');
      const delta=gross*rate/100;
      result='Uplift '+euros(delta)+' · Revised contribution '+euros(contribution+delta);
    }else{
      result=rows.map(([market,,refunds,cost])=>market+' net savings '+euros(refunds*rate/100-cost)+' (break-even '+(100*cost/refunds).toFixed(2)+'%)').join(' · ');
    }
    $('impact').textContent=result;
    return $('baseline').textContent+' '+$('rate-label').textContent+' — '+result;
  }
  $('rate').oninput=()=>{draft.rate=Number($('rate').value);model();save()};
  function render(i){
    step=i;
    const w=draft.work[i],stage=project.stages[i];
    $('task').textContent=stage?stage[0]:'Write your decision memo';
    $('request').textContent=stage?stage[1]:project.decision;
    $('model').hidden=!!stage;
    $('defend').hidden=!!stage;
    if(!stage)model();
    $('analysis').hidden=!stage;
    $('evidence').open=!stage;
    $('schema').open=!!stage;
    $('label').textContent=stage?'Finding · What changed and why does it matter?':'Recommendation · Cite numbers, uncertainty and a next step.';
    $('note').value=w.note;
    if(stage){
      $('hint').open=$('solution').open=false;
      $('hint').querySelector('p').textContent=stage[2];
      $('solution').querySelector('pre').textContent=stage[3];
      $('query').value=w.sql||'SELECT * FROM '+(key==='margin'?'orders':'shipments')+' LIMIT 10';
      if(ready&&!busy)$('message').textContent=w.rows?'Result checked.':'Run the preview, then replace it with your query.';
      $('output').replaceChildren();
      if(w.rows)$('output').append(table({rows:w.rows,columns:w.rows[0].map((_,j)=>'Column '+(j+1))}));
      $('next').textContent='Next · '+labels[i+1]+' →';
    }
    progress();
    save();
  }
  function exportWork(){
    const report=['# Northline · '+project.title,'ProDelta Academy · Synthetic simulation · 2025 · Monetary data in euro cents',project.brief];
    draft.work.forEach((w,i)=>{
      const stage=project.stages[i];
      report.push('## '+(stage?stage[0]:'Decision memo'),stage?stage[1]:project.decision);
      if(stage)report.push('~~~sql\n'+w.sql+'\n~~~',w.rows?'Checked result\n\n~~~\n'+w.rows.map(r=>r.join(' | ')).join('\n')+'\n~~~':'Unchecked');
      if(!stage)report.push(model());
      report.push(w.note||'Draft pending');
    });
    download(new Blob([report.join('\n\n')],{type:'text/markdown'}),'northline-'+key+'.md');
  }
  for(const [name,fields] of Object.entries(portfolioData.tables)){
    const row=document.createElement('section'),button=el('button','CSV ↓');
    button.setAttribute('aria-label','Download '+name+' CSV');
    button.onclick=()=>request({csv:name});
    const count=el('small','');
    count.id='case-'+name;
    row.append(button,el('b',name),count,el('div',grains[name]),el('code',fields.join(', ')));
    $('tables').append(row);
  }
  $('query').oninput=()=>{
    Object.assign(draft.work[step],{sql:$('query').value,rows:null});
    $('output').replaceChildren();
    if(ready)$('message').textContent='Query edited. Run again to update the result.';
    save();progress();
  };
  $('note').oninput=()=>{draft.work[step].note=$('note').value;save();progress()};
  $('run').onclick=()=>request({sql:$('query').value});
  $('check').onclick=()=>{
    draft.work[step].sql=$('query').value;
    save();
    request({sql:$('query').value,reference:project.stages[step][3]});
  };
  $('next').onclick=()=>{
    if(step===3)return exportWork();
    render(step+1);
    $('steps').scrollIntoView({block:'center'});
  };
  $('export').onclick=exportWork;
  track();
  return {
    open(name){
      key=name;project=portfolioCases[key];draft=drafts[key];
      $('title').textContent=project.title;
      $('brief').textContent=project.brief;
      $('owner').textContent='Northline · '+project.owner+' · Simulation';
      render(draft.step);
      build();
    },
    close:stop
  };
})();
