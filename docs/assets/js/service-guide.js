(() => {
'use strict';
const processes=[
[
['Discovery','We identify the decision your dashboard should support, such as which products to promote.','Tell us who uses the report and what they need to decide.','A shortlist of business questions and the metrics that answer them.'],
['Data assessment','We check how orders, refunds and costs match across your files.','Share anonymised samples and explain how you record returns.','A map of available data, missing fields and any limits on the analysis.'],
['Dashboard design','We sketch the main view and how users can drill down to a single order.','Choose the filters and comparisons your team uses most.','A dashboard layout to review before development.'],
['Development','We connect the agreed sources and build the charts, calculations and filters.','Provide approved access or exports and a contact for data questions.','A working dashboard with your agreed sales and margin measures.'],
['Validation','We compare dashboard totals with a closed reporting period and trace discrepancies.','Provide a trusted report and flag any unusual transactions.','A reconciliation showing matched totals and any remaining differences.'],
['Handover','We walk your team through a real decision and demonstrate the refresh process.','Nominate a dashboard owner and bring a question to explore.','The dashboard, metric definitions and a refresh guide.']
],[
['Requirements','We define the decision to model, such as how a discount affects profit.','Describe a typical pricing decision and the result you need.','A list of editable inputs and the outputs you want to compare.'],
['Business rules','We translate your costs, discounts and price limits into formulas.','Share the rules you use and a worked example with exceptions.','A calculation guide covering assumptions and exceptions.'],
['Model design','We lay out the controls and show how scenarios will compare side by side.','Choose useful ranges for prices, sales volume and costs.','A model layout with agreed defaults and input limits.'],
['Development','We build the calculator and add checks for invalid inputs.','Confirm the default scenario and any rounding rules.','A working calculator that updates results as inputs change.'],
['Scenario testing','We check ordinary cases and extremes such as zero sales or a price below cost.','Provide sample scenarios and the results you expect.','Tested calculations and clear warnings for unusual inputs.'],
['Handover','We demonstrate how to compare options and update assumptions.','Bring a pricing decision and identify who maintains the model.','The finished calculator, a worked example and update instructions.']
],[
['Process review','We trace a recurring report from the first export to the final email.','Walk us through one run and point out manual fixes.','A process map showing which tasks can be automated.'],
['Source mapping','We match fields across systems and check IDs, dates and file formats.','Share sample exports and describe when they arrive.','A field map with matching rules and source owners.'],
['Workflow design','We plan the run schedule and what happens if a file is late or duplicated.','Confirm deadlines, alert recipients and exceptions that need review.','A workflow diagram with clear stop and retry rules.'],
['Implementation','We connect the sources and build the import, checks and report delivery.','Arrange approved access and a safe destination for test reports.','A working pipeline ready for a trial run.'],
['Testing','We compare a trial run with your manual report and simulate a duplicate file.','Provide a known reporting period and verify the output.','A comparison of totals and evidence that exceptions are caught.'],
['Monitoring','We configure run logs and failure alerts and demonstrate how to restart a run.','Name the person who will respond and agree when to escalate.','An alert setup and recovery guide with clear ownership.']
],[
['Discovery','We identify the recurring decisions that need an analyst’s support.','Describe your reporting cycle and where your team loses time.','A proposed focus for the first month.'],
['Data audit','We review your reports for inconsistent definitions and gaps in coverage.','Share representative reports and explain which figures you trust.','A prioritised list of reporting issues and quick fixes.'],
['Roadmap','We rank requests by business value and fit them into the available hours.','Choose your priorities, budget and key deadlines.','A monthly work plan with scope, fees and review dates.'],
['Onboarding','We set up access, a request channel and a regular check-in.','Introduce the team and confirm who approves work.','A shared task list, meeting schedule and clear responsibilities.'],
['Monthly delivery','We update agreed reports and investigate changes in performance.','Share business context and flag new questions before the review.','Updated reports, findings and actions for the next meeting.'],
['Continuous improvement','We review which analyses led to decisions and retire unused reports.','Tell us what helped and what has changed in the business.','A revised plan for the next month with priorities and owners.']
]];
 const buttons=[...document.querySelectorAll('.sv-choice')],panels=[...document.querySelectorAll('.sv-panel')];
 function show(slug){
  const i=panels.findIndex(p=>p.id===slug);if(i<0)return;
  panels.forEach((p,j)=>p.hidden=j!==i);buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  document.querySelector('#detail-title').textContent='Detailed delivery process · '+panels[i].querySelector('h2').textContent;
  const details=document.querySelector('#detailed-process');details.replaceChildren();
  for(const [stage,work,input,result] of processes[i]){
   const row=document.createElement('div');row.className='sv-detail-row';
   const title=document.createElement('h4');title.textContent=stage;row.append(title);
   for(const [label,copy] of [['What we do',work],['What we need from you',input],['What you receive',result]]){
    const block=document.createElement('div'),strong=document.createElement('strong'),p=document.createElement('p');strong.textContent=label;p.textContent=copy;block.append(strong,p);row.append(block);
   }details.append(row);
  }
 }
 function select(slug,scroll=false){
  show(slug);if(location.hash!=='#'+slug)history.pushState(null,'','#'+slug);
  document.querySelectorAll('.nav a[href*="services.html#"]').forEach(a=>{if(a.hash==='#'+slug)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  if(scroll)document.querySelector('#guide').scrollIntoView({block:'start'});
 }
 buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.service)));
 document.querySelectorAll('a[href^="#"],a[href*="services.html#"]').forEach(a=>a.addEventListener('click',e=>{
   const slug=a.getAttribute('href').split('#').pop();if(panels.some(p=>p.id===slug)){e.preventDefault();select(slug,true);a.closest('.drop')?.removeAttribute('open');document.querySelector('#nav')?.classList.remove('open');document.querySelector('.navtoggle')?.setAttribute('aria-expanded','false');}
 }));
 function fromHash(scroll=false){const slug=location.hash.slice(1);if(panels.some(p=>p.id===slug)){show(slug);if(scroll)document.querySelector('#guide').scrollIntoView({block:'start'});}else if(!slug||slug==='industries'){show(panels[0].id);if(scroll&&slug==='industries')document.querySelector('#guide').scrollIntoView({block:'start'});}}
 window.addEventListener('popstate',()=>fromHash());window.addEventListener('hashchange',()=>fromHash(true));
 show(panels[0].id);document.querySelector('#interactive-services').hidden=false;document.querySelector('#delivery-details').hidden=false;fromHash(true);
 const $=id=>document.getElementById(id);
 function calc(){const price=+$('sv-price').value,cost=+$('sv-cost').value,qty=+$('sv-qty').value,eur=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
  $('sv-price-value').textContent=eur(price);$('sv-cost-value').textContent=eur(cost);$('sv-qty-value').textContent=qty;
  $('sv-revenue').textContent=eur(price*qty);$('sv-profit').textContent=eur((price-cost)*qty);$('sv-margin').textContent=((price-cost)/price*100).toFixed(1)+'%';
 }
 ['sv-price','sv-cost','sv-qty'].forEach(id=>$(id).addEventListener('input',calc));calc();
})();
