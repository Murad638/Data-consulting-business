
document.addEventListener('DOMContentLoaded',()=>{
 const modes=[...document.querySelectorAll('[data-mode]')],tools=[...document.querySelectorAll('[data-tool]')],panels=[...document.querySelectorAll('[data-tool-panel]')],dash=document.getElementById('dashboards'),tabbar=document.getElementById('al-calculator-tabs');
 let lastCalc='pricing-calculator';
 function view(mode,id){
  const calculators=mode==='calculators';if(calculators&&panels.some(p=>p.dataset.toolPanel===id))lastCalc=id;
  dash.hidden=calculators;tabbar.hidden=!calculators;
  modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  tools.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===lastCalc)));
  panels.forEach(p=>p.hidden=!calculators||p.dataset.toolPanel!==lastCalc);
  if(calculators)window.dispatchEvent(new Event('resize'));
 }
 function fromHash(){
  const hash=location.hash.slice(1);
  if(panels.some(p=>p.dataset.toolPanel===hash))view('calculators',hash);else view('dashboards');
 }
 function select(mode,id){
  const fragment=mode==='dashboards'?'dashboards':id||lastCalc;
  if(location.hash!=='#'+fragment){try{history.pushState(null,'','#'+fragment)}catch(e){location.hash=fragment}}
  view(mode,fragment);
 }
 modes.forEach(b=>b.addEventListener('click',()=>select(b.dataset.mode,lastCalc)));
 tools.forEach(b=>b.addEventListener('click',()=>select('calculators',b.dataset.tool)));
 window.addEventListener('hashchange',fromHash);window.addEventListener('popstate',fromHash);
 document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const id=a.hash.slice(1);if(panels.some(p=>p.dataset.toolPanel===id)){e.preventDefault();select('calculators',id);tabbar.scrollIntoView({block:'start'});}
 }));
 fromHash();
});

document.addEventListener('DOMContentLoaded',()=>{
 const calc=document.getElementById('calculator');if(!calc)return;
 const q=s=>calc.querySelector(s),ranges=[...calc.querySelectorAll('input[type="range"]')],diff=q('[data-profit-diff]'),clear=q('[data-profit-clear]');
 let saved=null;
 const money=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0});
 // Read the existing simulator's rendered output, not a second financial model.
 const current=()=>Number(q('#profit').textContent.replace(/[^0-9.\-−]/g,'').replace('−','-'));
 const update=()=>{diff.hidden=saved===null;clear.hidden=saved===null;if(saved===null)return;
  const now=current();diff.textContent='Saved profit: '+money.format(saved)+' · Current: '+money.format(now)+' · Change: '+money.format(now-saved)+' (rounded)';
 };
 q('[data-profit-save]').onclick=()=>{saved=current();update()};
 clear.onclick=()=>{saved=null;update()};
 calc.addEventListener('input',update);
 q('[data-reset]').addEventListener('click',update);
 calc.querySelectorAll('[data-profit-preset]').forEach(b=>b.onclick=()=>{
  const type=b.dataset.profitPreset,r=type==='growth'?ranges[5]:type==='cost'?ranges[1]:ranges[2];
  const value=type==='growth'?10:Number(r.value)+(type==='cost'?5:-5);
  r.value=Math.min(Number(r.max),Math.max(Number(r.min),value));r.dispatchEvent(new Event('input',{bubbles:true}));
 });
});
