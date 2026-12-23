'use strict';
// Stable IDs adapt the existing dbt banks to the shared assessment engine.
// Dedicated form items remain separate from topic/custom/mixed practice.
window.academySubjects=(()=>{
 const convert=(q,i,form)=>({id:'dbt-'+i,topic:'dbt',difficulty:'mixed',type:(q.correct||[0]).length>1?'multi':'single',prompt:q.prompt,options:q.choices,key:q.correct||[0],explanation:q.why,hint:'Consider dbt resource dependencies and command behaviour.',domain:dbtTopics[q.topic][0],code:q.code,lang:q.lang,form});
 const practice=dbtBank.map((q,i)=>convert(q,i,null));let index=practice.length;
 const forms=dbtExams.map((cases,form)=>cases.flatMap(c=>c.items.map(q=>convert({...q,code:c.code,lang:c.lang},index++,form))));
 const dbtCourses=dbtTopics.map(([name],i)=>{const questions=practice.filter(q=>q.domain===name).map(q=>q.id);return {id:'dbt-topic-'+i,title:'dbt · '+name,topic:'dbt',difficulty:'mixed',minutes:Math.max(15,Math.ceil(questions.length*1.5)),pro:false,description:'Practice from the original dbt question bank.',questions,kind:'quiz'}});
 const certification=forms.map((questions,i)=>({id:'dbt-mock-'+i,title:'dbt Analytics Engineering · Mock '+(i+1),topic:'dbt',difficulty:'mixed',minutes:120,pro:false,description:'Dedicated 65-question certification preparation exam.',questions:questions.map(q=>q.id),kind:'certification'}));
 // New compact analytics starter sets; questions are original and linked to existing articles.
 const samples=[
 ['profit','Revenue and profitability','Revenue increases while operating profit falls. Which measure helps explain whether included variable costs are eroding profitability?',['Contribution margin','Page views','Number of product categories'],0,'Contribution margin compares revenue with included variable costs. Check fixed costs as well when explaining operating profit.','revenue-is-not-profit'],
 ['profit','Revenue and profitability','Revenue is €100,000 and included variable costs are €65,000. What is contribution profit?',['€65,000','€35,000','€100,000'],1,'Contribution profit is revenue less included variable costs: €35,000.','revenue-is-not-profit'],
 ['reporting','Reporting and KPIs','Two daily data sources each have multiple rows. How should the report compare sales with advertising spend?',['Join raw rows by date','Add a date filter only','Aggregate both sources to the intended daily grain before joining'],2,'Aggregate each source independently at the intended grain and reconcile both totals.','data-grain-before-joining'],
 ['profit','Revenue and profitability','A product has positive revenue but negative contribution profit. What should the analyst investigate first?',['The report colour','Unit costs, discounts and refunds','Number of report tabs'],1,'Review the costs and deductions directly associated with sales.','revenue-is-not-profit'],
 ['reporting','Reporting and KPIs','Actual revenue is €90,000 against a target of €100,000. What is target attainment?',['10%','90%','110%'],1,'Actual revenue divided by target equals 90%.','what-small-businesses-should-focus-on'],
 ['reporting','Reporting and KPIs','A report shows sales growth but includes cancelled orders. What is the correct next step?',['Publish immediately','Delete historical data','Confirm the definition of paid sales and reconcile cancellations'],2,'Confirm the metric definition and reconcile against a trusted source.','data-contracts']
 ].map(([group,domain,prompt,options,key,explanation,article],i)=>({id:'analytics-v3-'+i,topic:'analytics',difficulty:'intermediate',type:'single',prompt,options,key:[key],explanation,hint:'Review the metric definition and what the source measures.',domain,group,article}));
 const analytics=['profit','reporting'].map(g=>{const qs=samples.filter(q=>q.group===g);return {id:'analytics-'+g,title:qs[0].domain,topic:'analytics',difficulty:'intermediate',minutes:5,pro:false,description:'Starter assessment · three business analytics questions.',questions:qs.map(q=>q.id),kind:'quiz'}});
 const bank=[...practice,...forms.flat(),...samples],courses=[...dbtCourses,...certification,...analytics];
 function migrateLegacy(){
  const progress=window.academyProgress;if(!progress||progress.read().dbtImportedV1)return;
  let old;try{old=JSON.parse(localStorage.getItem('prodelta-dbt-v1')||'null')}catch{return}
  if(!old)return;
  progress.change(d=>{
   if(d.dbtImportedV1)return;
   const mastered=new Set(d.mastered||[]),mistakes=new Set(d.mistakes);
   const importAnswer=(q,v)=>{const values=Array.isArray(v)?v:Number.isInteger(v)&&v>=0?[v]:[];if(!values.length)return false;const right=values.length===q.key.length&&q.key.every(i=>values.includes(i));if(right){mastered.add(q.id);mistakes.delete(q.id)}else if(!mastered.has(q.id))mistakes.add(q.id);return right};
   for(const q of practice)importAnswer(q,old.answers?.[Number(q.id.slice(4))]);
   // Preserve the original storage and active sessions; copy completed dedicated scores only.
   forms.forEach((rows,i)=>{const result=old.forms?.[i];if(!result||!Array.isArray(result.ids)||result.ids.length!==65||result.ids.some(id=>!rows.some(q=>q.id==='dbt-'+id)))return;let right=0;rows.forEach(q=>{if(importAnswer(q,result.answers?.[Number(q.id.slice(4))]))right++});const course='dbt-mock-'+i;d.results||={};if(!d.results[course])d.results[course]={right,total:65,revision:2};});
   d.mastered=[...mastered];d.mistakes=[...mistakes];d.dbtImportedV1=true;
  });
 }
 return {bank,courses,topics:[{id:'analytics',label:'Data Analytics'},{id:'dbt',label:'dbt'}],migrateLegacy};
})();

