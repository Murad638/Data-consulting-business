/* Shared, dependency-free waterfall chart. Values are supplied by existing models. */
const ProDeltaWaterfall=(()=>{
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function geometry(steps){
  let balance=0;
  const rows=steps.map(([label,amount,kind='change'])=>{
   if(!Number.isFinite(amount))throw new Error('Invalid waterfall amount');
   const start=kind==='total'?0:balance,end=kind==='total'?amount:balance+amount;
   balance=end;return {label,amount,kind,start,end};
  });
  const min=Math.min(0,...rows.flatMap(r=>[r.start,r.end])),max=Math.max(0,...rows.flatMap(r=>[r.start,r.end]));
  const range=max-min||1,position=n=>(n-min)/range*100;
  return {rows,zero:position(0),position};
 }
 function render(steps,decimals=0){
  const {rows,zero,position}=geometry(steps);
  const currency=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:decimals,maximumFractionDigits:decimals});
  const formatted=r=>r.kind==='change'&&r.amount>0?'+'+currency.format(r.amount):currency.format(Object.is(r.amount,-0)?0:r.amount);
  const result=rows.at(-1);
  return '<div class="wf-chart" data-wf-final="'+result.end+'" style="--wf-zero:'+zero+'%"><div class="wf-steps" style="--wf-count:'+rows.length+'">'+rows.map((r,i)=>{
   const lo=position(Math.min(r.start,r.end)),span=Math.abs(position(r.end)-position(r.start)),end=position(r.end);
   const kind=r.kind==='total'?(i===0?'reference':r.amount<0?'negative':'positive'):r.amount<0?'negative':'positive';
   const detail=r.label+': '+formatted(r)+(r.kind==='total'?'':' · Running total: '+currency.format(r.end));
   return '<div class="wf-step wf-'+kind+'" tabindex="0" data-tip="'+escape(detail)+'" aria-label="'+escape(detail)+'" title="'+escape(detail)+'" style="--wf-lo:'+lo+'%;--wf-span:'+span+'%;--wf-end:'+end+'%"><span class="wf-label">'+escape(r.label)+'</span><strong class="wf-value">'+escape(formatted(r))+'</strong><div class="wf-track"><i></i></div></div>';
  }).join('')+'</div><p class="wf-key">Grey: starting total · Teal: increase or positive result · Red: decrease or loss</p></div>';
 }
 function controls(view='comparison',label='Comparison'){
  return '<div class="wf-switch" role="group" aria-label="Chart view"><button type="button" data-wf-view="comparison" aria-pressed="'+(view==='comparison')+'">'+escape(label)+'</button><button type="button" data-wf-view="waterfall" aria-pressed="'+(view==='waterfall')+'">Waterfall</button></div>';
 }
 function update(root,steps,decimals=0,label='Comparison'){
  if(!root)return;
  let chart=root.querySelector('[data-wf-output]'),original=root.querySelector('[data-wf-original]');
  if(!chart){
   original.insertAdjacentHTML('beforebegin',controls('comparison',label));
   original.insertAdjacentHTML('afterend','<div data-wf-output hidden></div>');
   chart=root.querySelector('[data-wf-output]');
   root.querySelector('.wf-switch').addEventListener('click',e=>{
    const button=e.target.closest('[data-wf-view]');if(!button)return;
    const show=button.dataset.wfView==='waterfall';original.hidden=show;chart.hidden=!show;
    root.querySelectorAll('[data-wf-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   });
  }
  chart.innerHTML=render(steps,decimals);
 }
 return {geometry,render,controls,update};
})();
