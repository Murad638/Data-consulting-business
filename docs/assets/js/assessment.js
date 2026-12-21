'use strict';
(async()=>{const $=id=>document.getElementById(id);if(!$('exam-start'))return;let bank,topics;try{({bank,topics}=await window.prodeltaBankReady)}catch(e){$('catalog-count').textContent='Question bank could not load. Reload to try again.';return}
const key='prodelta-assessment-v1',cardKey='prodelta-flashcards-v1',labels={analytics:'Data Analytics',dbt:'dbt',mixed:'Mixed skills',all:'Mixed professional assessment',sql:'Advanced SQL',engineering:'Data Engineering'},types={blank:'Fill the gap',number:'Numerical answer',match:'Match the pairs',single:'Single choice',multi:'Multiple select',order:'Ordering'};
const SESSION_SIZE=20;
const courses=[...window.academyCatalog.courses,...window.academySubjects.courses];
topics=[...topics,...window.academySubjects.topics];window.academySubjects.migrateLegacy();
for(const course of courses) labels[course.id]=course.title;
bank=window.prodeltaQuestionBank=bank.concat(window.academyCatalog.extra,window.academySubjects.bank);
  let kind='quiz';
  const fields = ['search-tests','test-topic','test-level','test-time','test-access','test-mode'];
  function filter(){
    const [search,subject,level,duration,access,mode] = fields.map(id=>$(id).value);
    const results=window.academyProgress.read().results || {};
    document.querySelectorAll('[data-ac-subject]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.acSubject===subject)));
    const activeFilters=[subject,level,duration,access].filter(Boolean).length+Number(kind!=='all');
    $('filter-toggle').textContent=activeFilters?'Filters ('+activeFilters+')':'Filters';
    let active;
    try {
      const session=JSON.parse(localStorage.getItem('prodelta-assessment-v1'));
      if(valid(session) && !session.finished) active=session;
    } catch { /* The catalogue also works without storage. */ }
    const grid=$('courses');
    grid.replaceChildren();
    $('mode-note').textContent=kind==='certification'?'Certification mocks are always timed. Feedback follows submission.':mode==='exam'?'The timer starts when you open a card. Feedback follows submission.':'No timer. Check each answer with hints and explanations.';
    for(const c of courses){
      const format=c.kind==='certification'?'certification':c.id==='diagnostic'?'diagnostic':['engineer','senior','sql-interview','analyst','applied'].includes(c.id)?'mock':'quiz';
      if(kind!=='all' && format!==kind)continue;
      const tier=c.pro?'pro':'free';
      const time=c.minutes<=20?'20':c.minutes<=40?'40':'60';
      if(subject && c.topic!==subject || level && c.difficulty!==level || duration && time!==duration || access && tier!==access) continue;
      if(![c.title,c.description,labels[c.topic]].join(' ').toLowerCase().includes(search.trim().toLowerCase()))continue;
      const link=node('a','');
      link.href='assessment.html?course='+c.id+'&mode='+(c.kind==='certification'?'exam':mode);
      link.className='box course';
      const info=node('div','');
      info.className='course-info';
      info.append(node('small',labels[c.topic]+' · '+({quiz:'Quiz',mock:'Mock',certification:'Certification mock',diagnostic:'Diagnostic'})[format]),node('span',c.kind==='certification'?'Certification mock':c.pro?'Premium · Free now':'Free'));
      if(c.pro)info.lastChild.className='premium';
      // Keep prior scores in history, off cards whose question sets have changed.
      const prior=results[c.id];
      const result=prior?.total===c.questions.length && (!['analyst','senior'].includes(c.id)||prior.revision===2) ? prior : null;
      const pending=active?.course===c.id;
      const label=(pending?'In progress':result?'Completed':'Not completed')+(result?' · Last score '+result.right+'/'+result.total:'');
      link.append(info,node('h3',c.title),node('p',c.description),
        node('b',c.difficulty+' · '+c.questions.length+' questions · '+c.minutes+' min'),
        node('span',label),node('strong',pending && active.mode===(c.kind==='certification'?'exam':mode)?'Resume →':(mode==='exam'||c.kind==='certification'?'Timed exam':'Practice')+' →'));
      link.dataset.subject=c.topic;
      const bar=node('progress');
      bar.max=c.questions.length;
      bar.value=pending?active.ids.filter(id=>active.answers[id]?.length).length:result?.right||0;
      bar.setAttribute('aria-label',pending?'Answered questions':'Previous correct answers');
      link.insertBefore(bar,link.lastChild);
      grid.append(link);
    }
    $('matches').textContent=grid.children.length ? grid.children.length+' assessments' : 'No matches. Reset the filters to see all assessments.';
  }

  function setKind(value,resetSubject=false){
    if(resetSubject){$('test-topic').value=value==='certification'?'dbt':'';$('test-level').value='';$('test-time').value='';$('test-access').value='';$('search-tests').value='';}
    kind=value;
    customView(false);
    for(const button of document.querySelectorAll('[data-kind]'))button.setAttribute('aria-pressed',String(button.dataset.kind===kind));
    filter();
  }
  for(const button of document.querySelectorAll('[data-kind]'))button.onclick=()=>{setKind(button.dataset.kind,true);syncBuilder()};
  fields.forEach(id=>$(id).oninput=filter);
for(const b of document.querySelectorAll('[data-ac-subject]'))b.onclick=()=>{$('test-topic').value=b.dataset.acSubject;$('test-topic').dispatchEvent(new Event('change'));filter()};
  $('clear-tests').onclick=()=>{fields.slice(0,-1).forEach(id=>$(id).value='');setKind('quiz')};
  filter();


function panel(button,target,open){
  $(target).hidden=!open;
  $(button).setAttribute('aria-expanded',String(open));
}
function customView(open){
  panel('custom-toggle','custom',open);
  $('academy-home').hidden=open;
  document.querySelector('.start-here').hidden=open;
  $('custom-toggle').setAttribute('aria-pressed',String(open));
  for(const button of document.querySelectorAll('[data-kind]'))button.setAttribute('aria-pressed',String(!open&&button.dataset.kind===kind));
}
$('custom-toggle').onclick=()=>customView(true);
$('filter-toggle').onclick=()=>panel('filter-toggle','extra-filters',$('extra-filters').hidden);
$('reading-toggle').onclick=()=>panel('reading-toggle','reading',$('reading').hidden);
let state=null,zoom=0,storageOK=true;topics.forEach(t=>{labels[t.id]=t.label;const o=document.createElement('option');o.value=t.id;o.textContent=t.label;$('topic-select').append(o)});const eligible=()=>bank.filter(q=>q.form==null&&($('topic-select').value==='all'||q.topic===$('topic-select').value)&&($('difficulty-select').value==='all'||q.difficulty===$('difficulty-select').value));function catalog(){const n=eligible().length;$('catalog-count').textContent=n===0?'No questions available for this selection.':n<SESSION_SIZE?'This selection has fewer than 20 questions; all will be included.':'20 randomly selected questions per session';$('start-session').disabled=n===0;renderLibrary();renderResources()}['topic-select','difficulty-select'].forEach(id=>$(id).onchange=catalog);
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{storageOK=false}}
function save(){write(key,state);if(!storageOK){const n=$('storage-notice');if(n)n.hidden=false}}
function cards(){const v=read(cardKey,[]);return Array.isArray(v)?v.filter(id=>bank.some(q=>q.id===id)):[]}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function btn(text,fn,cls='ws-btn'){const b=node('button',text,cls);b.type='button';b.onclick=fn;return b}
function screen(id){['exam-start','exam-session','result','flashcards'].forEach(x=>$(x).hidden=x!==id);$('back-to-setup').hidden=id==='exam-start';window.scrollTo(0,0)}
function current(){return bank.find(q=>q.id===state.ids[state.index])}
function answer(q){return state.answers[q.id]||[]}
function typed(q){return q.type==='blank'||q.type==='number'}
function answerText(q,values){
  if(typed(q))return values===q.key?q.options[0]:values[0]??'';
  if(q.type==='match')return q.pairs.map((name,i)=>name+' — '+(q.options[values[i]]||'Skipped')).join(' · ');
  return values.map(i=>q.options[i]).join(q.type==='order'?' → ':'; ');
}
function renderInput(q,f,frozen){
  function commit(value){
    state.answers[q.id]=value;
    save();
    $('check-answer').disabled=frozen||!complete(q);
    $('answered').textContent=count()+' / '+state.ids.length+' answered';
    renderNav();
  }
  if(typed(q)){
    const input=node('input',undefined,'typed-answer');
    input.type='text';
    input.maxLength=80;
    if(q.type==='number')input.inputMode='decimal';
    input.setAttribute('aria-label',types[q.type]);
    input.placeholder=q.type==='number'?'Enter a number':'Type the missing word';
    input.value=answer(q)[0]??'';
    input.disabled=frozen;
    input.oninput=()=>commit(input.value.trim()?[input.value.trim()]:[]);
    f.append(input);
  }else q.pairs.forEach((name,i)=>{
    const row=node('label',name,'match-row');
    const select=node('select');
    select.append(new Option('Choose a match',''));
    for(const j of state.orders[q.id])select.append(new Option(q.options[j],String(j)));
    select.value=String(answer(q)[i]??'');
    select.disabled=frozen;
    select.onchange=()=>{
      const values=Array.from(q.pairs,(_,j)=>answer(q)[j]??null);
      values[i]=select.value===''?null:Number(select.value);
      commit(values.some(v=>v!==null)?values:[]);
    };
    row.append(select);
    f.append(row);
  });
  if(frozen)f.append(node('p','Correct answer · '+answerText(q,q.key)));
}
function attempted(q){return answer(q).length>0}
function complete(q){if(q.type==='match')return answer(q).length===q.key.length&&answer(q).every(Number.isInteger);return q.type==='order'?answer(q).length===q.options.length:attempted(q)}
function correct(q){const a=answer(q);
if(typed(q)){
  const value=String(a[0]??'').trim();
  return q.type==='number'?/^[+-]?\d+(?:[.,]\d+)?$/.test(value)&&Number(value.replace(',','.'))===Number(q.options[0]):value.toLowerCase()===q.options[0].toLowerCase();
}
if(q.type==='match')return complete(q)&&a.every((v,i)=>v===q.key[i]);return a.length===q.key.length&&(q.type==='order'?a.every((v,i)=>v===q.key[i]):q.key.every(v=>a.includes(v)))}
function count(){return state.ids.filter(id=>attempted(bank.find(q=>q.id===id))).length}
function start(category,mode,ids,course){const selected=ids?bank.filter(q=>ids.includes(q.id)):bank.filter(q=>q.form==null&&(category==='all'||q.topic===category));if(!selected.length)return;state={version:1,category,mode,course:course?.id,ids:course?.id.startsWith('round-')||course?.kind==='certification'?[...ids]:shuffle(selected.map(q=>q.id)),orders:Object.fromEntries(selected.map(q=>[q.id,shuffle(q.options.map((_,i)=>i))])),index:0,answers:{},checked:{},flags:{},deadline:mode==='exam'?(course?.deadline||Date.now()+(course?.minutes||45)*60000):null,finished:false};save();screen('exam-session');render();tick()}
function valid(s){return s&&s.version===1&&Array.isArray(s.ids)&&s.ids.length&&s.ids.every(id=>bank.some(q=>q.id===id))&&Number.isInteger(s.index)&&s.index>=0&&s.index<s.ids.length&&s.orders&&s.answers&&s.checked&&s.flags&&['practice','exam'].includes(s.mode)}
function select(q,i){if(state.checked[q.id])return;let a=answer(q);if(q.type==='single')a=[i];else if(a.includes(i))a=a.filter(v=>v!==i);else a=[...a,i];state.answers[q.id]=a;save();render()}
function orderMove(q,i,delta){const a=[...answer(q)],j=i+delta;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];state.answers[q.id]=a;save();render()}
function renderQuestion(q){const frozen=!!state.checked[q.id],a=answer(q),f=node('fieldset');f.append(node('legend',q.prompt));if(q.code)f.append(node('pre',q.code,'exam-code'));if(typed(q)||q.type==='match')renderInput(q,f,frozen);else if(q.type==='order'){f.append(node('p','Select steps in order. Use the arrows to change their position.','ws-muted'));const list=node('ol',undefined,'ordered-answer');a.forEach((v,i)=>{const li=node('li');li.append(node('span',q.options[v]));if(!frozen){const controls=node('div',undefined,'order-controls');const up=btn('↑',()=>orderMove(q,i,-1));up.disabled=i===0;up.setAttribute('aria-label','Move step '+(i+1)+' up');const down=btn('↓',()=>orderMove(q,i,1));down.disabled=i===a.length-1;down.setAttribute('aria-label','Move step '+(i+1)+' down');controls.append(up,down,btn('Remove',()=>select(q,v)));li.append(controls)}else li.dataset.outcome=v===q.key[i]?'correct':'wrong';list.append(li)});f.append(list);if(!frozen){const available=node('div',undefined,'order-available');state.orders[q.id].filter(i=>!a.includes(i)).forEach(i=>available.append(btn(q.options[i],()=>select(q,i),'order-option')));f.append(available)}}else{state.orders[q.id].forEach(i=>{const label=node('label',undefined,'answer-option'),input=node('input');input.type=q.type==='multi'?'checkbox':'radio';input.name='practice-question';input.dataset.choice=String(i);input.checked=a.includes(i);input.disabled=frozen;input.onchange=()=>{select(q,i);$('question').querySelector('[data-choice="'+i+'"]')?.focus({preventScroll:true})};label.append(input,node('span',q.options[i]));if(frozen){if(q.key.includes(i)){label.dataset.outcome='correct';label.append(node('small',a.includes(i)?'✓ Your answer · correct':'✓ Correct answer'))}else if(a.includes(i)){label.dataset.outcome='wrong';label.append(node('small','× Your answer · incorrect'))}}f.append(label)})}$('question').replaceChildren(f)}
function articleFor(q){const articles=window.prodeltaInsightResources||[],text=(q.prompt+' '+q.explanation+' '+(q.domain||'')).toLowerCase();const slug=q.article||(/snapshot|historical|point.in.time|scd/.test(text)?'point-in-time-correctness':/replay|retry|cdc|incremental|late event/.test(text)?'replay-safe-data-pipelines':/contract|schema|data test|validat/.test(text)?'data-contracts':/grain|fan.out|many.to.many|duplicate|join/.test(text)?'data-grain-before-joining':/profit|margin|revenue/.test(text)?'revenue-is-not-profit':/normalis|normaliz/.test(text)?'normalization-vs-denormalization':null);return slug?articles.find(a=>a.href.includes(slug)):null}
function articleLink(q){const r=articleFor(q);if(!r)return null;const el=node('div',undefined,'academy-feedback-resource'),a=node('a',r.title+' ↗');a.href=r.href;a.target='_blank';a.rel='noopener';el.append(node('strong','Related Insights article'),a);return el}
function feedback(q){const p=$('feedback');p.replaceChildren();if(state.mode==='exam'){p.append(node('h2','Exam mode'),node('p','Feedback is available after submission. Flag difficult questions and return to them later.'));return}if(!state.checked[q.id]){p.append(node('h2','Practice feedback'),node('p','Choose your answer, then select Check answer to view the explanation. Skipped questions reveal no answers.'));const hint=node('details',undefined,'guidance-hint');hint.append(node('summary','Need a hint?'),node('p',q.hint));p.append(hint);return}const ok=correct(q);p.append(node('h2',ok?'✓ Correct':'× Not quite',ok?'feedback-correct':'feedback-wrong'),node('h3','Key concept'),node('p',q.explanation));if(q.type==='order'){p.append(node('h3','Correct order'));const l=node('ol');q.key.forEach(i=>l.append(node('li',q.options[i])));p.append(l)}const article=articleLink(q);if(article)p.append(article);const saved=cards().includes(q.id);p.append(btn(saved?'Remove flashcard':'Save to flashcards',()=>{write(cardKey,saved?cards().filter(id=>id!==q.id):[...cards(),q.id]);feedback(q)}))}
function renderNav(){const nav=$('navigator'),seg=$('segments');nav.replaceChildren();seg.replaceChildren();state.ids.forEach((id,i)=>{const q=bank.find(x=>x.id===id),status=state.checked[id]?(correct(q)?'correct':'wrong'):attempted(q)?'answered':'empty';const b=btn('',()=>{state.index=i;save();render()},'question-number');b.append(node('span',String(i+1),'nav-number'));const mark={empty:'○',answered:'●',correct:'✓',wrong:'×'}[status];b.append(node('span',mark,'nav-status-mark'));if(state.flags[id])b.append(node('span','⚑','nav-flag-mark'));b.dataset.status=status;b.dataset.flagged=String(!!state.flags[id]);b.setAttribute('aria-label','Question '+(i+1)+', '+status+(state.flags[id]?', flagged':''));if(i===state.index)b.setAttribute('aria-current','step');nav.append(b);const s=node('span');s.dataset.status=status;s.dataset.flagged=String(!!state.flags[id]);if(i===state.index)s.className='current';seg.append(s)})}
function render(){const q=current();$('session-title').textContent=state.course?.startsWith('round-')?'Weekly technical interview':labels[state.category]||'Review incorrect answers';$('session-mode').textContent=state.mode==='exam'?'Timed exam · answers hidden':'Practice · instant feedback';$('counter').textContent='Question '+(state.index+1)+' of '+state.ids.length;$('answered').textContent=count()+' / '+state.ids.length+' answered';$('question-meta').textContent=labels[q.topic]+' · '+q.difficulty+' · '+types[q.type];$('flag').setAttribute('aria-pressed',String(!!state.flags[q.id]));$('flag').textContent=state.flags[q.id]?'⚑ Flagged · remove':'⚐ Flag for review';$('prev').disabled=state.index===0;$('next').textContent=state.index===state.ids.length-1?'Finish →':'Next →';$('clear-answer').disabled=!attempted(q)||!!state.checked[q.id];$('check-answer').hidden=state.mode==='exam';$('check-answer').disabled=!complete(q)||!!state.checked[q.id];renderQuestion(q);feedback(q);renderNav()}
function next(){if(state.index<state.ids.length-1){state.index++;save();render()}else askSubmit()}
function askSubmit(){const n=state.ids.length-count();$('submit-summary').textContent=count()+' answered · '+n+' unanswered · '+Object.values(state.flags).filter(Boolean).length+' flagged.';$('submit-dialog').showModal()}
function finish(){if(!state||state.finished)return;if($('submit-dialog').open)$('submit-dialog').close();state.finished=true;save();
  window.academyProgress.record(state.ids.map(id=>bank.find(q=>q.id===id)),state.mode,attempted,correct,courses.find(c=>c.id===state.course));
  if(state.course==='diagnostic'){
    const scores={sql:0,engineering:0};
    for(const q of bank.filter(q=>state.ids.includes(q.id)))if(correct(q))scores[q.topic]++;
    window.academyProgress.change(data=>{data.plan={scores,date:Date.now(),done:[]}});
  }
  if(state.course?.startsWith('round-')){
    const id=state.course.slice(6);
    const points=state.ids.filter(q=>correct(bank.find(item=>item.id===q))).length;
    window.academyProgress.change(data=>{data.rounds ||= {};data.rounds[id]??=points});
  }
  results()}
function results(){
 screen('result');const r=$('result'),qs=state.ids.map(id=>bank.find(q=>q.id===id)),n=count(),score=qs.filter(correct).length,wrong=n-score,unanswered=qs.length-n,pct=Math.round(score/qs.length*100);
 const heading=node('div',undefined,'results-heading');const title=node('div');title.append(node('h1','Assessment results'),node('p',(labels[state.category]||'Professional assessment')+' · '+(state.mode==='exam'?'Timed exam':'Practice session')+' · '+n+' attempted · '+unanswered+' unanswered'));heading.append(title,node('span','Session completed','results-complete'));
 const course=courses.find(c=>c.id===state.course);
 if(state.course==='diagnostic'||state.course?.startsWith('round-')){
   const plan=state.course==='diagnostic';
   const link=node('a',plan?'View my seven-day plan →':'See competition results →','button');
   link.href='academy.html#'+(plan?'plan':'round');
   heading.append(link);
 }
 if(course){
   const weak=qs.filter(q=>!correct(q));
   const review=courses.filter(c=>c.id!==course.id && !c.pro)
     .map(c=>({course:c,count:weak.filter(q=>c.questions.includes(q.id)).length}))
     .sort((a,b)=>b.count-a.count)[0];
   const message=!weak.length?'All correct. Try a more advanced set or a timed run.':
     review?.count ? 'Try '+review.course.title+' next. It covers '+review.count+' of the questions you missed or skipped.':
     'Review '+weak.length+' missed or skipped questions. '+course.description;
   heading.append(node('p',message));
 }
 const actions=node('div',undefined,'ws-actions');const workspace=node('a','My workspace','ws-btn');workspace.href='academy.html#workspace';actions.append(workspace);
 if(course){
   const more=node('a','Browse assessments','button');
   more.href='assessment.html';
   actions.append(more);
 }else actions.append(btn('New assessment',home,'button'));const misses=qs.filter(q=>attempted(q)&&!correct(q)).map(q=>q.id);if(misses.length)actions.append(btn('Retry incorrect',()=>start(state.category,'practice',misses)));actions.append(btn('Flashcards',showCards));
 const overview=node('div',undefined,'results-overview'),scoreCard=node('section',undefined,'results-score'),ring=node('div',undefined,'score-ring');ring.setAttribute('role','img');ring.setAttribute('aria-label',pct+' percent correct');ring.style.setProperty('--score',String(pct)+'%');const inner=node('div');inner.append(node('strong',pct+'%'),node('span','Overall score'));ring.append(inner);scoreCard.append(ring,node('p',score+' of '+qs.length+' questions correct'));
 const performance=node('section',undefined,'results-performance');performance.append(node('h2','Answer distribution'));const dist=node('div',undefined,'results-distribution');for(const [v,t,kind] of [[score,'Correct','correct'],[wrong,'Incorrect','wrong'],[unanswered,'Unanswered','empty']]){const seg=node('span');seg.dataset.status=kind;seg.style.flexGrow=String(v);seg.hidden=v===0;dist.append(seg)}performance.append(dist);
 const metrics=node('div',undefined,'exam-metrics');for(const [v,t,kind,icon] of [[score,'Correct','correct','✓'],[wrong,'Incorrect','wrong','×'],[unanswered,'Unanswered','empty','○']]){const m=node('div');m.dataset.status=kind;m.append(node('span',icon+' '+t),node('strong',String(v)));metrics.append(m)}performance.append(metrics,node('p','Unanswered questions earn no points. Only attempted answers can be reviewed.','ws-muted'));overview.append(scoreCard,performance);
 const breakdown=node('div',undefined,'topic-breakdown');for(const t of [...new Set(qs.map(q=>q.topic))]){const group=qs.filter(q=>q.topic===t),c=group.filter(correct).length,a=group.filter(attempted).length;const row=node('div');const title=node('div',undefined,'topic-title');title.append(node('strong',labels[t]),node('span',Math.round(c/group.length*100)+'%'));row.append(title,node('span',c+' correct · '+(a-c)+' incorrect · '+(group.length-a)+' unanswered'));const bar=node('div',undefined,'results-distribution');for(const [v,k] of [[c,'correct'],[a-c,'wrong'],[group.length-a,'empty']]){const seg=node('span');seg.dataset.status=k;seg.style.flexGrow=String(v);seg.hidden=v===0;bar.append(seg)}row.append(bar);breakdown.append(row)}
 const reviewHeader=node('div',undefined,'review-header');reviewHeader.append(node('h2','Review attempted answers'));const filters=node('div',undefined,'ws-actions');const ul=node('ul',undefined,'learn-review');const empty=node('p','No attempted answers in this view.','ws-muted');empty.hidden=n!==0;
 function filter(kind){let shown=0;ul.querySelectorAll('li.review-item').forEach(li=>{li.hidden=kind!=='all'&&li.dataset.status!==kind;if(!li.hidden)shown++});empty.hidden=shown!==0;filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===kind)))}
 for(const [kind,label] of [['all','All ('+n+')'],['wrong','Incorrect ('+wrong+')'],['correct','Correct ('+score+')']]){const b=btn(label,()=>filter(kind));b.dataset.filter=kind;b.setAttribute('aria-pressed',String(kind==='all'));filters.append(b)}reviewHeader.append(filters);
 qs.forEach((q,i)=>{if(!attempted(q))return;const ok=correct(q),li=node('li',undefined,'review-item');li.dataset.status=ok?'correct':'wrong';const d=node('details',undefined,'review-details'),summary=node('summary');summary.append(node('span',(ok?'✓ Correct':'× Incorrect'),'review-status'),node('span','Question '+(i+1)+' · '+labels[q.topic],'review-topic'),node('strong',q.prompt,'review-prompt'));d.append(summary);if(q.code)d.append(node('pre',q.code,'exam-code'));const grid=node('div',undefined,'review-answers');for(const [label,values,kind] of [['Your answer',answer(q),ok?'correct':'wrong'],['Correct answer',q.key,'correct']]){const box=node('div',undefined,'review-answer');box.dataset.status=kind;box.append(node('strong',label),node('p',(typed(q)&&kind==='correct'?q.options[0]:answerText(q,values))));grid.append(box)}d.append(grid,node('h3','Why this is correct'),node('p',q.explanation));const article=articleLink(q);if(article)d.append(article);const save=btn(cards().includes(q.id)?'Flashcard saved':'Save flashcard',()=>{write(cardKey,[...new Set([...cards(),q.id])]);save.textContent='Flashcard saved'});d.append(save);li.append(d);ul.append(li)});
 const controls=node('div',undefined,'review-controls');controls.append(btn('Expand all',()=>ul.querySelectorAll('li:not([hidden]) details').forEach(d=>d.open=true)),btn('Collapse all',()=>ul.querySelectorAll('details').forEach(d=>d.open=false)));r.replaceChildren(heading,overview,actions,node('h2','Performance by topic'),breakdown,reviewHeader,controls,ul,empty,node('p','Practice results are not verified recruitment scores.','ws-muted'));r.focus()
}
const resources=[{title:'SQL Lab',summary:'Write and execute SQL on realistic datasets, with feedback and conceptual hints.',kind:'Coding lab',meta:'Hands-on practice',icon:'code',href:'sql-lab.html',topics:['sql','engineering'],levels:['beginner','intermediate','advanced']},...(window.prodeltaInsightResources||[]).filter(r=>r.topics.some(id=>topics.some(t=>t.id===id)))];
const resourceIcons={pipeline:'M4 5h16v4H4z M4 11h16v4H4z M4 17h16v3H4z',code:'M8 6 2 12l6 6 M16 6l6 6-6 6 M14 4l-4 16',stream:'M3 5h5v5H3z M16 14h5v5h-5z M8 7.5h8v9h-5 M8 16.5h3',table:'M3 4h18v16H3z M3 10h18 M9 4v16 M15 4v16',chart:'M3 3v18h18 M7 17v-5 M12 17V8 M17 17V5'};
function resourceIcon(name){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');p.setAttribute('d',resourceIcons[name]);p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.6');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');svg.append(p);return svg}
function renderResources(){const root=$('recommended-learning'),topic=$('topic-select').value,level=$('difficulty-select').value;root.replaceChildren();const matched=resources.filter(r=>(topic==='all'||r.topics.includes(topic)||(topic==='dbt'&&r.topics.includes('engineering')))&&(level==='all'||r.levels.includes(level)));for(const r of matched){const a=node('a',undefined,'learning-resource');a.href=r.href;const art=node('span',undefined,'resource-art');art.append(resourceIcon(r.icon));const copy=node('div',undefined,'resource-copy');const meta=node('div',undefined,'resource-meta');meta.append(node('span',r.kind,'resource-kind'),node('span',r.meta));copy.append(node('strong',r.title),node('p',r.summary),meta);a.append(art,copy,node('span','↗','resource-arrow'));root.append(a)}if(!matched.length)root.append(node('p','No dedicated resources for this selection yet. Explore all Insights for other learning materials.','ws-muted'))}
const coverage={"sql":{"beginner":[["Filtering and sorting",["sql-b001","sql-v2-004"],"Distinguish row filters from grouping, and choose the correct ordering direction."],["Joins and missing values",["sql-b002","sql-v2-003","sql-v2-008"],"Understand which rows survive a join, how missing values behave, and how to provide defaults."],["Aggregation and grouping",["sql-v2-001","sql-v2-002","sql-v2-005"],"Calculate counts, averages and totals at the intended grouping level, including missing values."],["Keys and set operations",["sql-v2-006","sql-v2-007"],"Understand primary identifiers and how set operators handle duplicate rows."]],"intermediate":[["Join cardinality and anti-joins",["q9","q16","d2","sql-v2-010","sql-v2-012","sql-v2-013"],"Reason about one-to-many joins, unmatched keys and the effect of NULL on anti-joins."],["Aggregation and reconciliation",["q2","q11","m2","sql-v2-009","sql-v2-014"],"Combine independently aggregated data, validate totals and distinguish weighted metrics from simple averages."],["Ranking and window functions",["sql-v2-011","sql-v2-016"],"Interpret tied ranks and choose ranking functions for distinct values."],["Cohorts, snapshots and temporal data",["q6","q17","sql-v2-015"],"Interpret retention cohorts and account balances; identify overlapping historical validity intervals."]],"advanced":[["Temporal joins and change events",["q3","d1"],"Evaluate historical dimension versions and choose the current state from order changes."],["Window frames and sessionisation",["q4","q8","q10","o2","sql-v2-020","sql-v2-023"],"Reason about peers, deterministic running totals, calendar windows and inactivity-based sessions."],["Transactions and indexing",["sql-v2-017","sql-v2-018","sql-v2-019","sql-v2-024"],"Understand statement visibility, concurrent updates, composite indexes and atomic replacement."],["Recursive queries and allocation",["sql-v2-021","sql-v2-022"],"Detect cycles in recursive hierarchies and reason about conservation of allocated measures."]]},"engineering":{"beginner":[["ETL and full loads",["eng-v2-001","eng-v2-004"],"Distinguish extraction, transformation and loading, and understand when a full refresh is appropriate."],["Schema, keys and completeness",["eng-b002","eng-v2-002","eng-v2-006"],"Identify business keys, required fields and changes in input schemas before processing data."],["Logging, lineage and scheduling",["eng-b001","eng-v2-003","eng-v2-007"],"Understand job dependencies, diagnostic logs and the metadata needed to trace dataset origins."],["Credential management",["eng-v2-005"],"Recognise why credentials need protected storage and controlled access."]],"intermediate":[["Data quality and reconciliation",["q7","q12","q15","eng-v2-013"],"Investigate duplicated joins, missing costs, rejected records and discrepancies between sources and targets."],["API extraction and retries",["c1","eng-v2-008","eng-v2-010"],"Reason about repeated input files, pagination failures, rate limits and safe retries."],["Schema evolution and freshness",["eng-v2-011","eng-v2-012"],"Assess optional schema changes and distinguish late source delivery from genuine zero activity."],["Orchestration and performance",["q19","eng-v2-009","eng-v2-014"],"Understand dependency graphs, overlapping jobs and how to diagnose slow transformations."]],"advanced":[["CDC, deletes and version ordering",["q1","m1","eng-v2-020"],"Compare source versions with arrival order, reason about repeated changes and prevent stale updates reviving deleted entities."],["Watermarks and streaming semantics",["q5","eng-v2-015","eng-v2-016"],"Distinguish event time from processing progress, evaluate late-data policies and reason about broker replay."],["Checkpoints and atomic publication",["q13","o1","eng-v2-019","eng-v2-021"],"Identify durable commit boundaries, safe checkpoint progression, concurrent writes and consistent snapshot publication."],["Backfills, reproducibility and skew",["q18","eng-v2-017","eng-v2-018"],"Understand how historical inputs and code affect reproducibility, and diagnose uneven work across partitions."]]}};
// Keep article practice in the regular question bank and coverage list.
const articleSets = [
  ['contracts', 'Data contracts', 'Check the grain, units, completeness and compatibility of a delivery.'],
  ['normalization', 'Normalization and denormalization', 'Place facts on the right record and avoid double counting in reports.']
];
for (const [prefix, title, description] of articleSets) {
  const questions = bank.filter(q => q.id.startsWith(prefix + '-'));
  for (const level of ['beginner', 'intermediate']) {
    const ids = questions.filter(q => q.difficulty === level).map(q => q.id);
    if (ids.length) coverage.engineering[level].push([title, ids, description]);
  }
  if (new URLSearchParams(location.search).get('practice') !== prefix || !questions.length) continue;
  const launch = btn('Practise ' + title + ' (' + questions.length + ' questions)', () => {
    const saved = read(key, null);
    if (valid(saved) && !saved.finished && !window.confirm('Start practice and replace saved progress?')) return;
    start('engineering', 'practice', questions.map(q => q.id));
  }, 'button');
  $('exam-start').querySelector('h1').after(launch);
}
for(const subject of ['analytics','dbt']){
 const qs=bank.filter(q=>q.topic===subject&&q.form==null);
 coverage[subject]={};
 for(const level of [...new Set(qs.map(q=>q.difficulty))]){
  const rows=qs.filter(q=>q.difficulty===level);
  coverage[subject][level]=[...new Set(rows.map(q=>q.domain))].map(domain=>[domain,rows.filter(q=>q.domain===domain).map(q=>q.id),'Practise and review the applied concepts in this topic.']);
 }
}
function renderLibrary(){const list=$('topic-library');list.replaceChildren();list.scrollTop=0;const pool=eligible(),level=$('difficulty-select').value,selected=$('topic-select').value;$('coverage-selection').textContent=(selected==='all'?'All topics':labels[selected])+' · '+(level==='all'?'All levels':level.charAt(0).toUpperCase()+level.slice(1));for(const t of topics){const qs=pool.filter(q=>q.topic===t.id);for(const l of ['beginner','intermediate','advanced','mixed']){const group=qs.filter(q=>q.difficulty===l);if(!group.length)continue;const ids=new Set(group.map(q=>q.id)),card=node('section',undefined,'coverage-topic coverage-level');card.dataset.level=l;const head=node('div',undefined,'coverage-card-heading');head.append(node('h3',t.label),node('span',l.charAt(0).toUpperCase()+l.slice(1),'coverage-level-label'));card.append(head);const ul=node('ul',undefined,'coverage-skills');const matches=(coverage[t.id]?.[l]||[]).filter(([,keys])=>keys.some(id=>ids.has(id)));for(const [title,keys,description] of matches){const li=node('li');li.append(node('strong',title),node('p',description));ul.append(li)}const covered=new Set(matches.flatMap(([,keys])=>keys));if(group.some(q=>!covered.has(q.id)))ul.append(node('li','Additional practice in this topic'));card.append(ul);list.append(card)}}if(!pool.length)list.append(node('p','No assessment content matches this selection.','ws-muted'))}
function home(){filter();screen('exam-start');const s=read(key,null);$('resume-session').hidden=!valid(s);$('resume-session').textContent=s?.finished?'View last results':'Resume saved session';catalog()}
function showCards(){screen('flashcards');const root=$('flashcards');root.replaceChildren(node('h1','Saved flashcards'),btn('← Assessments',home));const ids=cards();if(!ids.length)root.append(node('p','No flashcards yet. Save a concept after checking an attempted question.'));ids.forEach(id=>{const q=bank.find(x=>x.id===id),d=node('details',undefined,'flashcard');d.append(node('summary',q.prompt),node('p',q.explanation),btn('Remove',()=>{write(cardKey,cards().filter(x=>x!==id));showCards()}));root.append(d)})}
function tick(){if(!state||state.finished||$('exam-session').hidden)return;const t=$('timer');if(state.mode==='practice'){t.textContent='No time limit';t.setAttribute('aria-label','Practice mode: no time limit');return}const left=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));t.textContent='Time left: '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');t.setAttribute('aria-label','Time remaining');if(left===0)finish()}
$('start-session').onclick=()=>{const old=read(key,null);if(valid(old)&&!old.finished&&!window.confirm('Start a new session and replace saved progress?'))return;start($('topic-select').value,document.querySelector('[name=mode]:checked').value,shuffle(eligible()).slice(0,SESSION_SIZE).map(q=>q.id))};
$('resume-session').onclick=()=>{const s=read(key,null);if(!valid(s))return;state=s;if(s.finished)results();else{screen('exam-session');render();tick()}};
$('back-to-setup').onclick=()=>{if(state&&!state.finished&&!$('exam-session').hidden){save();if(state.mode==='exam'&&!window.confirm('Return to setup? Your timed assessment will continue counting down.'))return}home()};$('open-flashcards').onclick=showCards;$('prev').onclick=()=>{if(state.index>0){state.index--;save();render()}};$('next').onclick=next;$('flag').onclick=()=>{const id=current().id;state.flags[id]=!state.flags[id];save();render()};$('clear-answer').onclick=()=>{delete state.answers[current().id];save();render()};$('check-answer').onclick=()=>{const q=current();if(state.mode==='practice'&&complete(q)){state.checked[q.id]=true;save();render()}};$('finish').onclick=askSubmit;$('cancel-submit').onclick=()=>$('submit-dialog').close();$('confirm-submit').onclick=finish;$('font-size').onclick=()=>{zoom=(zoom+1)%3;document.body.style.setProperty('--question-scale',String([1,1.15,1.3][zoom]));$('font-size').textContent='Text size: '+['Standard','Large','Extra large'][zoom]};setInterval(tick,1000);const params=new URLSearchParams(location.search);if(['diagnostic','all','quiz','mock','certification'].includes(params.get('kind')))setKind(params.get('kind'));for(const [id,param] of [['topic-select','topic'],['difficulty-select','difficulty']]){const value=params.get(param);if([...$(id).options].some(o=>o.value===value))$(id).value=value}
// The card filters and custom builder share the same subject, level and mode.
const pairs=[['test-topic','topic-select'],['test-level','difficulty-select']];
function syncBuilder(){
  for(const [field,select] of pairs)$(select).value=field==='test-topic'&&$(field).value==='mixed'?'all':$(field).value||'all';
  document.querySelector('[name=mode][value='+$('test-mode').value+']').checked=true;
  catalog();
}
for(const [field,select] of pairs){
  $(field).addEventListener('change',syncBuilder);
  $(select).addEventListener('change',()=>{$(field).value=$(select).value==='all'?'':$(select).value;filter()});
  $(field).value=$(select).value==='all'?'':$(select).value;
}
$('test-mode').addEventListener('change',syncBuilder);
$('clear-tests').addEventListener('click',syncBuilder);
for(const radio of document.querySelectorAll('[name=mode]'))radio.onchange=()=>{$('test-mode').value=radio.value;filter()};
if(params.get('mode')==='exam')$('test-mode').value='exam';
if(params.has('topic')||params.has('difficulty')||params.has('retry')) customView(true);
if(params.get('kind')==='certification')$('test-topic').value='dbt';
if(params.has('subject')&&[...$('test-topic').options].some(o=>o.value===params.get('subject'))){$('test-topic').value=params.get('subject');syncBuilder();filter();}
if(params.get('kind')==='certification'){syncBuilder();filter();}
if(params.get('mode')==='exam')document.querySelector('[name=mode][value=exam]').checked=true;
home();
$('courses').addEventListener('click',event=>{
  const card=event.target.closest('a');
  if(!card||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  launchCourse(new URL(card.href).searchParams);
});
function launchCourse(params){
let chosen=courses.find(c=>c.id===params.get('course'));
if(params.has('round')){
  const round=window.academyCatalog.roundAt();
  if(!round.open||round.id!==params.get('round')||window.academyProgress.read().rounds?.[round.id]!=null){
    location.replace('academy.html#round');return;
  }
  chosen=round.course;
  labels[chosen.id]=chosen.title;
  params.set('mode','exam');
}
if(chosen){
  const old=read(key,null);
  const mode=chosen.kind==='certification'||params.get('mode')==='exam'?'exam':'practice';
  history.replaceState(null,'',location.pathname);
  if(valid(old)&&!old.finished&&old.course===chosen.id&&old.mode===mode){
    $('resume-session').click();
  }else if(!valid(old)||old.finished||window.confirm('Replace your unfinished assessment with '+chosen.title+'?')){
    if(chosen.id.startsWith('round-')){
      const round=window.academyCatalog.roundAt();
      const saved=window.academyProgress.read().starts?.[round.id];
      const deadline=saved||Math.min(round.end,Date.now()+900000);
      if(!round.open||deadline<=Date.now()){location.replace('academy.html#round');return}
      window.academyProgress.change(data=>{data.starts ||= {};data.starts[round.id]=deadline});
      chosen.deadline=deadline;
    }
    start(chosen.id,mode,chosen.questions,chosen);
  }
}
}
const returnTarget=new URLSearchParams(location.search).get('from');
const destinations={plan:'Study plan',round:'Competition',workspace:'My workspace',interviews:'Interviews'};
if(Object.hasOwn(destinations,returnTarget)){
  const exit=document.querySelector('.workspace-exit');
  exit.hidden=false;
  exit.textContent='← '+destinations[returnTarget];
  exit.href='academy.html#'+returnTarget;
  if(document.referrer&&new URL(document.referrer).pathname.endsWith('/academy.html')&&history.length>1){
    exit.onclick=event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      history.back();
    };
  }
}
if(params.get('from')==='lessons'){
  const exit=document.querySelector('.workspace-exit');
  exit.hidden=false;
  exit.textContent='← SQL Lab';
  exit.href='sql-lab.html';
}
launchCourse(params);
if(params.has('flashcards'))showCards();
if(params.get('retry')==='mistakes'){
  const retry=btn('Practise missed questions',()=>{
    const old=read(key,null);
    if(valid(old)&&!old.finished&&!window.confirm('Replace your current session with retry practice?'))return;
    const ids=window.academyProgress.read().mistakes.filter(id=>bank.some(q=>q.id===id));
    retry.remove();
    if(ids.length)start('review','practice',ids.slice(0,SESSION_SIZE));
  },'button');
  const size=window.academyProgress.read().mistakes.filter(id=>bank.some(q=>q.id===id)).length;
  if(size){
    retry.textContent='Retry '+Math.min(size,SESSION_SIZE)+' missed question'+(size===1?'':'s');
    $('custom-toggle').before(retry);
  }
}
})();