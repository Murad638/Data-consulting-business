'use strict';
(()=>{const $=id=>document.getElementById(id);if(!$('flow-detail'))return;
const flow=[
['STEP 01 · PREPARATION','Develop expertise','Refresh professional skills with material grounded in consulting problems. Existing practitioners can go directly to the assessment.','What matters','Technical reasoning, understanding data grain, and awareness of business context.','Explore assessments','quiz'],
['STEP 02 · EVALUATION','Demonstrate ability','Complete realistic exams and SQL projects. Strong candidates should explain their assumptions, edge cases and validation strategy, not just obtain a number.','What we evaluate','Correctness, reproducibility, data quality, clear reasoning and maintainable solutions.','Open professional assessment','quiz'],
['STEP 03 · INTRODUCTION','Meet ProDelta','When formal review is available, selected candidates may receive an introductory interview to discuss their experience, decisions and approach to client work.','What to expect','A conversation about technical depth, communication, problem-solving and professional fit.','Practise the SQL challenges','project'],
['STEP 04 · OPPORTUNITIES','Project consideration','Candidates who demonstrate relevant capabilities and professional fit may be prioritised for suitable ongoing or future consultancy projects.','Important distinction','No employment, interview or paid project is guaranteed. Opportunities depend on real client demand, budget and suitability.','Return to assessment','quiz']];
function showFlow(i){const v=flow[i];document.querySelectorAll('[data-flow]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.flow===i)));['flow-kicker','flow-title','flow-text','flow-label','flow-criteria'].forEach((id,j)=>$(id).textContent=v[j]);$('flow-action').textContent=v[5];$('flow-action').onclick=()=>{location.href=v[6]==='project'?'sql-lab.html':'assessment.html'}}
document.querySelectorAll('[data-flow]').forEach(b=>b.onclick=()=>showFlow(+b.dataset.flow));showFlow(0);
})();
