'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const projects = !!byId('project');
  const paths = [
    {
      role: 'Data Analyst', topic: 'sql',
      aim: 'Build a sales report you can defend when the totals don’t match.',
      article: ['What does one row represent?', 'data-grain-before-joining'],
      sql: ['Build one row per order', '026'],
      project: 'Reconcile a sales report',
      scenario: 'The shop reports €330 in sales. Each row is an item, but the order total repeats for every item. How much did customers spend?',
      data: [['Order','Item','Item €','Order €'],['A12','Bag',60,120],['A12','Scarf',60,120],['B07','Boots',90,90]],
      assignment: 'Write a query or describe a calculation that counts each order once. Explain the difference to the store manager in two sentences.',
      prompt: 'Correct sales total in euros', answer: 210,
      hint: 'Look at the order IDs before summing the last column.',
      solution: 'A12 appears twice. Count €120 once and add €90 for B07 to get €210. The report overstated sales by €120. Group by order ID first. Summing distinct amounts would lose different orders with the same value.'
    },
    {
      role: 'Data Engineer', topic: 'engineering',
      aim: 'Design a reliable data pipeline that can handle late and repeated events.',
      article: ['How to make a pipeline safe to replay', 'replay-safe-data-pipelines'],
      sql: ['Audit conflicting order statuses', '025'],
      project: 'Investigate a payment retry',
      scenario: 'A payment feed replayed part of a batch. Event IDs identify individual payments. Two instalments can belong to one order.',
      data: [['Event','Order','Status','EUR'],['E1','A','Paid',80],['E1','A','Paid',80],['E2','A','Paid',20],['E3','B','Pending',50]],
      assignment: 'Define a rule for replayed events, a check for conflicting values and a test proving that a second run produces the same total.',
      prompt: 'Collected amount in euros', answer: 100,
      hint: 'One event is repeated. The pending payment has not settled.',
      solution: 'Keep one copy of E1 and retain E2. Both are paid, so €80 + €20 = €100. Exclude E3. Quarantine conflicting versions of the same event. Replay the batch and confirm two paid events and €100 collected.'
    },
    {
      role: 'Business Analyst', topic: 'analytics',
      aim: 'Turn sales and cost data into a recommendation about which product to promote.',
      article: ['Why revenue is not profit', 'revenue-is-not-profit'],
      sql: ['Compare product contribution', '021'],
      project: 'Choose a product to promote',
      scenario: 'The sales team wants to promote the highest-revenue product. The figures below are euro totals for the same month. Costs exclude shipping.',
      data: [['Product','Sales','Costs','Shipping'],['Desk',1200,850,180],['Chair',900,500,90],['Lamp',650,410,80]],
      assignment: 'Rank the products by contribution after shipping. Recommend one product and name one assumption you would check before increasing the advertising budget.',
      prompt: 'Highest product contribution in euros', answer: 310,
      hint: 'Subtract both product cost and shipping from sales for each row.',
      solution: 'Desk contributes €170, Chair €310 and Lamp €160. Test the chair first. Check how much extra demand advertising can generate and what each additional sale costs before scaling up.'
    }
  ];
  const key = 'prodelta-academy-path';
  let active = 0;
  let saved = {};
  function unavailable() {
    if (byId('storage')) byId('storage').textContent = 'Browser storage is unavailable. Progress lasts only on this page.';
  }
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}');
    if (data && typeof data === 'object' && !Array.isArray(data)) saved = data;
  } catch { unavailable(); }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(saved)); } catch { unavailable(); }
  }
  function progress() {
    const list = [...document.querySelectorAll('#journey input')];
    const count = list.filter(item => item.checked).length;
    byId('count').textContent = paths[active].role + ' · ' + count + ' of 4';
    document.querySelector('#progress-tracker progress').value = count;
    const next = list.find(item => !item.checked);
    const link = byId('resume');
    link.href = next ? next.closest('li').querySelector('a').href : '#interviews';
    link.textContent = next ? 'Next: ' + next.dataset.kind + ' →' : 'Prepare for an interview →';
  }
  function lessons(path) {
    byId('aim').textContent = path.aim;
    const rows = [
      ['Read',path.article[0],'../insights/' + path.article[1] + '.html'],
      ['SQL Lab',path.sql[0],'sql-lab.html?task=sql-' + path.sql[1]],
      ['Assess','Test your ' + ['SQL','data engineering','business analytics'][active] + ' skills','assessment.html?topic=' + path.topic],
      ['Project',path.project,'learners.html?path=' + path.topic]
    ];
    byId('journey').replaceChildren();
    rows.forEach(([kind,title,href], i) => {
      const row = document.createElement('li');
      const id = path.topic + '-' + i;
      row.innerHTML = '<input type="checkbox"><a><span></span><b></b></a>';
      const box = row.querySelector('input');
      box.setAttribute('aria-label','Mark complete: ' + title);
      box.dataset.kind = kind;
      box.checked = saved[id] === true;
      box.onchange = () => { saved[id] = box.checked; save(); progress(); };
      row.querySelector('a').href = href;
      row.querySelector('span').textContent = kind;
      row.querySelector('b').textContent = title;
      byId('journey').append(row);
    });
    progress();
  }
  function project(path) {
    byId('role').textContent = path.role + ' · Simulation';
    byId('question').textContent = path.project;
    for (const id of ['scenario','assignment','prompt']) byId(id).textContent = path[id];
    byId('figures').innerHTML = path.data.map((row,i) => {
      const tag = i ? 'td' : 'th';
      return '<tr>' + row.map(cell => '<'+tag+'>'+cell+'</'+tag+'>').join('') + '</tr>';
    }).join('');
    byId('solution').open = false;
    byId('reason').textContent = path.solution;
    byId('result').textContent = '';
    byId('answer').value = '';
    byId('return').href = 'academy.html?path=' + path.topic + '#paths';
    byId('check-answer').onsubmit = event => {
      event.preventDefault();
      byId('result').textContent = byId('answer').valueAsNumber === path.answer
        ? 'Correct. Compare your reasoning with the worked solution, then tick off the project on your path.'
        : 'Try again. ' + path.hint;
    };
  }
  function choose(index) {
    active = index;
    const path = paths[index];
    saved.selected = path.topic;
    save();
    document.querySelectorAll('[data-path]').forEach(button => {
      button.setAttribute('aria-pressed', Number(button.dataset.path) === active);
    });
    if (projects) project(path);
    else lessons(path);
  }
  document.querySelectorAll('[data-path]').forEach(button => {
    button.onclick = () => {
      choose(Number(button.dataset.path));
      const url = new URL(location.href);
      url.searchParams.set('path', paths[active].topic);
      history.replaceState(null, '', url);
    };
  });
  const selected = new URLSearchParams(location.search).get('path') || saved.selected;
  choose(Math.max(0,paths.findIndex(p => p.topic === selected)));
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  if (projects) return;
  // A local section link keeps this page mounted. Dismiss its menu on activation.
  document.getElementById('nav').addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !link.hash || link.pathname !== location.pathname) return;
    link.closest('details')?.removeAttribute('open');
    byId('nav').classList.remove('open');
    document.querySelector('.navtoggle').setAttribute('aria-expanded', 'false');
  });

  // Rotate existing SQL Lab exercises by calendar month.
  const monthly = [
    ['008','Count orders once','How many distinct orders are in the feed?'],
    ['010','From price to net sales','Use line items to calculate sales after discounts.'],
    ['013','Trace the refunds','Find the items that customers returned.'],
    ['015','Look inside each basket','Identify orders with multiple lines.'],
    ['017','Find missing dates','Check for gaps before reporting on advertising spend.'],
    ['021','Compare products','Work out which items contribute most after costs.'],
    ['024','Spot repeat business','Calculate how much revenue comes from returning buyers.'],
    ['001','Clean a replayed feed','Remove repeated events without losing new information.'],
    ['002','Measure retention','Follow groups of customers after their first purchase.'],
    ['004','Recover historical prices','Match each sale to the price in force at the time.'],
    ['025','Catch a status conflict','Find inconsistent updates before publishing orders.'],
    ['026','Rebuild the order report','Combine order lines without counting a sale twice.']
  ];
  const now = new Date();
  const [task,title,brief] = monthly[now.getMonth()];
  byId('month').textContent = now.toLocaleString('en',{month:'long'}) + ' · SQL challenge';
  byId('challenge-title').textContent = title;
  byId('brief').textContent = brief;
  byId('challenge').href = 'sql-lab.html?task=sql-' + task;
})();
