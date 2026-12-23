'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const progress = window.academyProgress;
  const bank = window.prodeltaQuestionBank.concat(window.academyCatalog.extra,window.academySubjects.bank);
  const tasks = window.prodeltaCodingTasks.filter(t => t.language === 'sql');
  const topics = {sql:'SQL', engineering:'Data engineering',analytics:'Data analytics',dbt:'dbt'};
  const node = (tag, text) => {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  };
  const percent = (right,total) => Math.round(right * 100 / total) + '%';
  // Read completed legacy mock scores alongside normal history without mutating either store.
  // Partial sessions and unrelated question IDs remain preserved in the original storage.
  function assessmentHistory(data){
    let legacy=[];
    try{
      const old=JSON.parse(localStorage.getItem('prodelta-dbt-v1')||'null');
      if(Array.isArray(old?.history))legacy=old.history.filter(row=>row&&Number.isInteger(row.score)&&row.score>=0&&row.score<=65&&Number.isFinite(row.at)&&row.at>0&&row.at<=8640000000000000).map(row=>({date:row.at,mode:'exam',scores:{dbt:{right:row.score,total:65}},legacyDbt:true}));
    }catch{}
    return [...data.history,...legacy].sort((a,b)=>b.date-a.date);
  }

  const courses=[...window.academyCatalog.courses,...window.academySubjects.courses];window.academySubjects.migrateLegacy();
  function achievements(data){
    const assignments=Object.values(data.offices||{}).reduce((sum,r)=>sum+r.completed,0);
    const xp=assignments*5+2*(data.mastered||[]).length+data.solved.length*10+data.week.length*5;
    $('xp').textContent=xp+' XP';
    $('level').textContent=xp>=300?'Advanced':xp>=100?'Intermediate':'Beginner';
    const days=new Set(data.days||[]);
    const now=new Date();
    const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
    let streak=0, cursor=days.has(today)?today:today-1;
    while(days.has(cursor--))streak++;
    $('streak').textContent=streak+(streak===1?' day':' days');
    const badges=[];
    if(xp)badges.push('First steps');
    if(data.expert)badges.push('SQL Expert');
    if(Object.values(data.offices||{}).some(r=>r.completed===3))badges.push('First briefing');
    if(data.week.length===5)badges.push('Analyst week');
    if([...days].some(d=>[1,2,3,4,5,6].every(n=>days.has(d-n))))badges.push('Seven days');
    $('badges').textContent=badges.join(' · ')||'Earn your first XP';
  }
  window.renderAcademyOverview=()=>{
    const data=progress.read();
    const sessions=assessmentHistory(data).filter(r=>r.scores&&Object.values(r.scores).some(s=>s.total>0));
    const values=sessions.map(r=>{const counts=Object.values(r.scores);return counts.reduce((n,s)=>n+s.right,0)/counts.reduce((n,s)=>n+s.total,0)});
    $('overview-assessments').textContent=String(sessions.length);
    $('overview-mistakes').textContent=String(bank.filter(q=>data.mistakes.includes(q.id)).length);
    $('overview-score').textContent=values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length*100)+'%':'—';
  };
  window.renderAcademyOverview();
  window.renderPracticeWorkspace = () => {
    const data = progress.read();
    achievements(data);
    $('my-sql').textContent = data.solved.length + ' of ' + tasks.length + ' SQL challenges solved';
    const totals = {};
    let right = 0, total = 0;
    $('history').replaceChildren();
    const sessions = assessmentHistory(data).filter(entry => entry.scores && Object.keys(entry.scores).some(t => Object.hasOwn(topics,t)));
    sessions.forEach(({date,mode,scores,course,legacyDbt},i) => {
      let earned = 0, possible = 0;
      for (const [topic,score] of Object.entries(scores)) {
        earned += score.right;
        possible += score.total;
        if (!Object.hasOwn(topics,topic)) continue;
        const sum = totals[topic] ||= {right:0,total:0};
        sum.right += score.right;
        sum.total += score.total;
      }
      right += earned;
      total += possible;
      if (i < 10) {
        const name = legacyDbt ? 'dbt certification mock (previous version)' : courses.find(c=>c.id===course)?.title || (Object.keys(scores).length > 1 ? 'Mixed' : topics[Object.keys(scores)[0]]);
        const row = node('div',new Date(date).toLocaleDateString('en-GB') + ' · ' + name + (scores.analytics && !course ? ' (previous version)' : '') + (mode === 'exam' ? ' exam' : ' practice'));
        row.className = 'line';
        row.append(node('b',earned + '/' + possible));
        $('history').append(row);
      }
    });
    if (!total) $('history').textContent = 'Submit your first assessment to see results here.';
    $('performance').textContent = total ? percent(right,total) + ' correct · ' + sessions.length + ' sessions' : 'Start with a skills check';
    $('skills').replaceChildren();
    let weakest;
    for (const [topic,name] of Object.entries(topics)) {
      const score = totals[topic];
      const row = node('div',name + ' · ' + (score ? score.right + '/' + score.total + ' correct' : 'Not attempted'));
      if (score) {
        const bar = document.createElement('progress');
        bar.max = score.total;
        bar.value = score.right;
        bar.setAttribute('aria-label',name);
        row.append(bar);
        if (!weakest || score.right/score.total < totals[weakest].right/totals[weakest].total) weakest = topic;
      }
      $('skills').append(row);
    }
    $('next-skill').textContent = weakest && totals[weakest].right < totals[weakest].total
      ? 'Practise ' + topics[weakest] + ' next. It has your lowest accuracy over the last ' + sessions.length + ' submitted sessions, including retries.'
      : total ? 'Try a new subject or increase the difficulty.' : 'Choose a beginner assessment to get your first score.';
    const missed = bank.filter(q => data.mistakes.includes(q.id));
    $('retry').hidden = !missed.length;
    $('mistakes').replaceChildren();
    if (!missed.length) $('mistakes').textContent = 'No outstanding mistakes.';
    missed.forEach(q => {
      const item = document.createElement('details');
      item.append(node('summary',q.prompt));
      if (q.code) item.append(node('pre',q.code));
      item.append(node('b',q.key.map(i=>q.options[i]).join(q.type==='order'?' → ':', ')),node('p',q.explanation));
      $('mistakes').append(item);
    });
  };

  const week = [
    ['Monday','Measure the sales drop',
      'Finance reports €20,000 in May and €17,000 in June. How much did revenue fall relative to May?',
      ['17.6%','15%','3%'],1,'The €3,000 decline divided by the May baseline of €20,000 is 15%.'],
    ['Tuesday','Check duplicate orders',
      'The June export includes A17 for €500 twice with the same event ID. A18 is another €500 order. What should you remove?',
      ['Only the repeated A17 event','Every €500 order except one','Both A17 rows'],0,
      'Keep one row per event. Removing the repeated €500 brings June revenue to €16,500. A18 is a separate purchase.'],
    ['Wednesday','Find the source of the decline',
      'Online sales fell from €12,000 to €8,000. Store sales grew from €8,000 to €8,500. Which statement explains the corrected €3,500 decline?',
      ['Both channels lost sales','Stores lost €500','Stores offset €500 of the online loss'],2,
      'Online sales fell €4,000. The €500 store increase softened the drop. Investigate online sales first.'],
    ['Thursday','Choose a dashboard metric',
      'The website had 10,000 visits each month. Orders fell from 600 to 400. Average order value stayed at €20. Which metric best explains the online decline?',
      ['Average order value','Orders per visit','Total visits'],1,
      'Conversion fell from 6% to 4%. At €20 per order, 200 fewer orders explain the €4,000 online drop.'],
    ['Friday','Brief the manager',
      'You have sales and visit totals but no evidence about checkout errors. Which recommendation can you defend?',
      ['Fix the checkout bug immediately','Raise store prices to cover the loss','Compare checkout steps by device before deciding what to fix'],2,
      'The 17.5% corrected revenue drop is real. Conversion fell, but the cause is unknown. Check where shoppers leave before recommending a fix.']
  ];
  let index = Math.min(progress.read().week.length,week.length-1);
  function renderDay() {
    const saved = progress.read().week;
    const [day,title,brief,options,right,feedback] = week[index];
    $('day').textContent = day + ' · Task ' + (index+1);
    $('assignment').textContent = title;
    $('brief').textContent = brief;
    $('decisions').replaceChildren();
    const answered = saved[index] !== undefined;
    options.forEach((text,i)=>{
      const button = node('button',text);
      button.className = 'choice';
      button.setAttribute('aria-pressed',String(saved[index] === i));
      button.disabled = answered;
      button.onclick = () => {
        progress.change(data=>{if(data.week.length===index){progress.activity(data);data.week.push(i)}});
        renderDay();
      };
      $('decisions').append(button);
    });
    $('coach').textContent = answered ? (saved[index] === right ? 'Correct. ' : 'Review this decision. ') + feedback : '';
    $('advance').hidden = !answered || index === week.length-1;
    $('week-count').textContent = saved.length + ' of 5 complete · ' + saved.filter((v,i)=>week[i][4]===v).length + ' correct';
    $('week-log').replaceChildren();
    week.forEach(([day,title],i)=>{
      const button = node('button', day + ' · ' + title + (i<saved.length ? ' ✓' : ''));
      button.className = 'sub';
      button.disabled = i>saved.length;
      button.onclick = () => {index=i;renderDay()};
      $('week-log').append(button);
    });
    $('export-week').hidden = saved.length!==week.length;
  }
  $('advance').onclick = () => {index++;renderDay()};
  $('export-week').onclick = () => {
    const choices = progress.read().week;
    const lines = week.map(([day,title,,options,right,feedback],i)=>
      [day + ' — ' + title, 'My answer — ' + options[choices[i]],choices[i]===right?'Correct':'Review',feedback].join('\n'));
    const report = ['ProDelta Academy · North Market · Fictional practice simulation',$('week-count').textContent,...lines].join('\n\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
    link.download = 'North-Market-practice.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  renderDay();
})();
