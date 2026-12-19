(() => {
'use strict';

const $ = id => document.getElementById(id);
// Service, question, summary, deliverables, example, demo label, demo URL suffix, icon.
const services=[
['Dashboards & Analysis','Which products earn the most?','See how sales, refunds and fulfilment costs affect profit across products, customers and channels.',['Interactive sales dashboard','Product and channel margins','A guide to your key metrics'],'A shop sells €12,000 of goods. After €8,000 in product costs and €1,500 in fulfilment, €2,500 remains before other expenses.','Explore profit dashboard','?demo=profit','M3 3v18h18M8 16v-5m5 5V5m5 11V8'],
['Calculators & Simulators','Can you afford a discount?','Test a pricing decision before changing your offers. Adjust the assumptions to see what happens to your margin.',['Editable pricing model','Break-even calculation','Side-by-side scenarios'],'A €50 product costs €30 to make. With a 10% discount, you need to sell a third more units to earn the same gross profit.','Try pricing calculator','#pricing-calculator','M5 2h14v20H5zM8 6h8M9 11h.2m5.8 0h.2M9 15h.2m5.8 0h.2M9 19h.2m5.8 0h.2'],
['Data Integration & Automation','Still copying figures every Monday?','Connect your sales, payment and fulfilment exports. Check for missing files and duplicate orders before reports refresh.',['Connected data sources','Scheduled reporting workflow','Alerts for incomplete data'],'A payment file arrives twice. The workflow flags the repeat and holds the report until the totals reconcile.','Explore efficiency demo','?demo=efficiency','M2 5h7v5H2zM15 14h7v5h-7zM9 7h9v4m-3 6H6v-4'],
['Ongoing Data Partnership','Need an analyst each month?','Work with one point of contact to review performance, investigate changes and maintain your reporting.',['Monthly performance review','Prioritised analysis requests','Report maintenance'],'Sales rose but profit fell. Your analyst separates the effects of heavier discounts, product mix and rising delivery costs.','','','M2 12h5l3-8 4 16 3-8h5'],
['Corporate Training','What does your team want to learn?','Choose a hands-on workshop. We adapt the exercises to your team’s experience and agree on a practical outcome before delivery.',[], '','','','M2 9l10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 9v8']
];
const lessons=[
['Business analytics & KPIs','Owners and managers','Define a margin metric','Spot misleading comparisons','A KPI definition sheet','Investigate why a shop’s sales rose while its margin fell.'],
['SQL & business reporting','Analysts and reporting teams','Join orders and payments','Check totals against source data','A reusable SQL report','Find the join that doubled revenue and rebuild the query.'],
['Data automation with Python','Analysts and operations teams','Combine monthly files','Flag missing columns','A repeatable import script','Load three CSV exports and catch an unexpected column change.'],
['Reliable data pipelines','Data engineering teams','Define validation rules','Handle retries safely','A pipeline recovery checklist','Replay a failed delivery without counting the same orders twice.']];
const slugs = ['dashboards-analysis','calculators-simulators','data-integration','ongoing-data-partnership','corporate-training'];
let active=0,stage=0;
function selectService(index) {
  if (location.hash !== '#' + slugs[index]) history.pushState(null, '', '#' + slugs[index]);
  show(index);
}
function fromHash() {
  const index = slugs.indexOf(location.hash.slice(1));
  if (index >= 0 || !location.hash || location.hash === '#industries') {
    show(Math.max(index,0));
    if (index >= 0 || location.hash === '#industries') $('guide').scrollIntoView({block:'start'});
  }
}
const opts=rows=>rows.map((r,i)=>'<option value="'+i+'">'+r[0]+'</option>').join('');
$('mobile').innerHTML=opts(services);
$('mobile').onchange=e=>selectService(+e.target.value);
services.forEach((s,i)=>{const b=document.createElement('button');
  b.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+s[7]+'"/></svg>'+s[0];
  b.onclick=()=>selectService(i);
  $('choices').append(b)});

function offer(label,items,note,example){
  $('offer').innerHTML='<div class="service-row"><div><strong>'+label+'</strong><ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul></div><div class="example"><small>'+note+'</small>'+example+'</div></div>'}

function show(i){
  active=i;
  const s=services[i],train=i===4;
  $('mobile').value=i;
  [...$('choices').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  $('intro').innerHTML='<small>'+s[0]+'</small><h2>'+s[1]+'</h2><p>'+s[2]+'</p>';
$('workshop').hidden=!train;
  if(train){
    $('workshop').innerHTML='<select id="lesson" aria-label="Workshop">'+opts(lessons)+'</select>';
    const change=()=>{
      const l=lessons[$('lesson').value];
      offer(l[1],l.slice(2,5),'Workshop exercise',l[5]);
    };
    $('lesson').onchange=change;
    change();
  } else offer('What you receive',s[3],'Example',s[4]);
$('actions').innerHTML='<a class="cta" href="../company/contact.html?topic='+['dashboards-analysis','calculators-simulators','data-integration','partnership','training'][i]+'#inquiry">'+(train?'Discuss team training':'Discuss your project')+' ↗</a>'+(s[5]?'<a class="guide-link" href="../analytics/work.html'+s[6]+'">'+s[5]+' →</a>':'');
$('process').textContent=train?'How training works':'How we work';
  $('steps').replaceChildren();
  processes[i].map(row=>row[0]).forEach((x,j)=>{const b=document.createElement('button');
  b.innerHTML='<span>0'+(j+1)+'</span>'+x;
  b.onclick=()=>step(j);
    $('steps').append(b);
  });
  step(0);
}

// Each service has six stages: label, our work, customer input and deliverable.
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
],[
['Learning goals','We agree on one task participants should be able to complete independently.','Describe a recurring task where the team needs support.','A practical learning objective for the selected workshop.'],
['Skill assessment','We check current knowledge and tools to set the right difficulty.','Tell us about roles, prior experience and available software.','A starting level and short preparation checklist.'],
['Training plan','We tailor the exercise, agenda and delivery format to your team.','Confirm group size, dates and whether you prefer online or on-site training.','A workshop agenda, exercise outline and quote.'],
['Workshop','We demonstrate the task and coach participants through a realistic exercise.','Bring the agreed tools and a question from your daily work.','A completed exercise with feedback from the trainer.'],
['Resources','We document the solution and the checks that make it reliable.','Identify the parts your team wants to repeat on its own.','A worked solution and a reusable checklist.'],
['Follow-up','In an optional follow-up, we review how the team applied the exercise at work.','Bring an example of what worked and where the team got stuck.','Answers to outstanding questions and recommended next exercises.']
]];
function step(j){
 stage=j;
 const [,work,input,result]=processes[active][j];
 [...$('steps').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===j));
 const render=(id,label,copy)=>$(id).innerHTML='<small>'+label+'</small><p>'+copy+'</p>';
 render('task','What we do',work);
 render('input','What we need from you',input);
 render('outcome','What you receive',result);
 $('next').textContent=j===5?'Start over ↺':'Next step →';
}
$('next').onclick=()=>step((stage+1)%6);
show(0);
$('service-fallback').hidden=true;
$('interactive-services').hidden=false;
window.addEventListener('hashchange', fromHash);
fromHash();

})();
