'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const progress = window.academyProgress;
  const bank = window.prodeltaQuestionBank;
  const tasks = window.prodeltaCodingTasks.filter(t => t.language === 'sql');
  const topics = {sql:'SQL', engineering:'Data engineering', analytics:'Business analytics'};
  const node = (tag, text) => {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  };
  const percent = (right,total) => Math.round(right * 100 / total) + '%';
  const date = new Date();
  const day = Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()) / 86400000;
  const daily = tasks[day % tasks.length];
  $('daily').href = 'sql-lab.html?task=' + daily.id;
  $('daily-title').textContent = daily.title + (progress.read().solved.includes(daily.id) ? ' · Solved ✓' : ' →');

  const cards = [...document.querySelectorAll('[data-page=tests] .academy-tiles .box')];
  function filter() {
    const query = $('search-tests').value.trim().toLowerCase();
    const level = $('test-level').value;
    const mode = $('test-mode').value;
    let visible = 0;
    for (const card of cards) {
      const link = card.querySelector('a');
      const url = new URL(link.href);
      const topic = url.searchParams.get('topic');
      const pool = bank.filter(q => q.topic === topic && (level === 'all' || q.difficulty === level));
      const match = [card.querySelector('h3').textContent, ...pool.map(q => q.prompt)].join(' ').toLowerCase().includes(query);
      card.hidden = !pool.length || !match;
      if (card.hidden) continue;
      visible++;
      url.searchParams.set('difficulty',level);
      url.searchParams.set('mode',mode);
      link.href = url.href;
      link.textContent = mode === 'exam' ? 'Set up exam →' : 'Set up practice →';
      card.querySelector('small').textContent = Math.min(20,pool.length) + ' questions · ' + (mode === 'exam' ? '45 min' : 'Self-paced');
    }
    $('matches').textContent = visible ? visible + ' of ' + cards.length + ' subjects' : 'No matches. Try another skill or level.';
  }
  $('search-tests').oninput = $('test-level').onchange = $('test-mode').onchange = filter;
  filter();

  window.renderPracticeWorkspace = () => {
    const data = progress.read();
    $('my-path').textContent = $('count').textContent;
    $('my-sql').textContent = data.solved.length + ' of ' + tasks.length + ' SQL challenges solved';
    $('my-week').textContent = 'Virtual workplace · ' + data.week.length + ' of 5';
    const totals = {};
    let right = 0, total = 0;
    $('history').replaceChildren();
    data.history.forEach(({date,mode,scores},i) => {
      let earned = 0, possible = 0;
      for (const [topic,score] of Object.entries(scores)) {
        const sum = totals[topic] ||= {right:0,total:0};
        sum.right += score.right;
        sum.total += score.total;
        earned += score.right;
        possible += score.total;
      }
      right += earned;
      total += possible;
      if (i < 10) {
        const name = Object.keys(scores).length > 1 ? 'Mixed' : topics[Object.keys(scores)[0]];
        const row = node('div',new Date(date).toLocaleDateString('en-GB') + ' · ' + name + (mode === 'exam' ? ' exam' : ' practice'));
        row.className = 'line';
        row.append(node('b',earned + '/' + possible));
        $('history').append(row);
      }
    });
    if (!total) $('history').textContent = 'Submit your first assessment to see results here.';
    $('performance').textContent = total ? percent(right,total) + ' correct · ' + data.history.length + ' sessions' : 'Start with a skills check';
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
      ? 'Practise ' + topics[weakest] + ' next. It has your lowest accuracy over the last ' + data.history.length + ' submitted sessions, including retries.'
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
        progress.change(data=>{if(data.week.length===index)data.week.push(i)});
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
