'use strict';
(() => {
  const byId = id => document.getElementById(id);
  if (byId('project')) {
    const projects = [
      {
        role: 'Data Analyst', topic: 'sql',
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
        project: 'Investigate a payment retry',
        scenario: 'A payment feed replayed part of a batch. Event IDs identify individual payments. Two instalments can belong to one order.',
        data: [['Event','Order','Status','EUR'],['E1','A','Paid',80],['E1','A','Paid',80],['E2','A','Paid',20],['E3','B','Pending',50]],
        assignment: 'Define a rule for replayed events, a check for conflicting values and a test proving that a second run produces the same total.',
        prompt: 'Collected amount in euros', answer: 100,
        hint: 'One event is repeated. The pending payment has not settled.',
        solution: 'Keep one copy of E1 and retain E2. Both are paid, so €80 + €20 = €100. Exclude E3. Quarantine conflicting versions of the same event. Replay the batch and confirm two paid events and €100 collected.'
      },
    ];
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
      byId('check-answer').onsubmit = event => {
        event.preventDefault();
        byId('result').textContent = byId('answer').valueAsNumber === path.answer
          ? 'Correct. Compare your reasoning with the worked solution.'
          : 'Try again. ' + path.hint;
      };
    }

    const params = new URLSearchParams(location.search);
    const buttons = document.querySelectorAll('[data-project]');
    function choose(index) {
      for (const button of buttons) button.setAttribute('aria-pressed', Number(button.dataset.project) === index);
      project(projects[index]);
    }
    for (const button of buttons) button.onclick = () => {
      const index = Number(button.dataset.project);
      choose(index);
      history.replaceState(null,'','?project='+projects[index].topic);
    };
    choose((params.get('project') || params.get('path')) === 'engineering' ? 1 : 0);
    return;
  }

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
  byId('challenge').title = brief;
  byId('challenge').href = 'sql-lab.html?task=sql-' + task;
})();
