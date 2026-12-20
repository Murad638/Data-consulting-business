'use strict';
(() => {
  const root = document.getElementById('academy-home');
  const pages = Array.from(root.querySelectorAll('[data-page]'));
  const roles = ['analytics', 'engineering', 'business'];
  const topics = ['sql', 'engineering', 'analytics'];
  const paths = root.querySelectorAll('[data-path]');
  const answers = {
    sample0: [1, 'A LEFT JOIN keeps every customer. Customers without orders get NULL values in the order columns.'],
    sample1: [2, 'The same event ID identifies a retry. Counting it once prevents a duplicate payment.'],
    sample2: [0, 'Gross profit is €350. Divide €350 by €1,000 in sales to get a gross margin of 35%.']
  };

  function show() {
    const topic = new URLSearchParams(location.search).get('path');
    let key = location.hash.slice(1);
    if (key === 'progress-tracker' || (topic && (!key || key === 'paths'))) key = 'study';
    if (key === 'tests') { location.replace('assessment.html'); return; }
    if(key.startsWith('desk/')){window.officeRole=key.slice(5);key='desk'}
    if(['plan','library','round','game'].includes(key))window.showLearning(key);
    if (key === 'office' || key === 'desk') window.showOffice(key);
    if (key === 'monthly') key = 'lab';
    if (key === 'lab') { location.replace('sql-lab.html'); return; }
    const current = pages.find(page => page.dataset.page === key) || pages[0];
    for (const page of pages) page.hidden = page !== current;
    if (current.dataset.page === 'study') {
      const index = topics.indexOf(topic);
      if (index >= 0 && paths[index].getAttribute('aria-pressed') !== 'true') paths[index].click();
      root.querySelector('#study-title').textContent = root.querySelector('[data-path][aria-pressed=true]').textContent;
    }
    if (current.dataset.page === 'workspace') window.renderPracticeWorkspace();
    const heading = current.querySelector('h1');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    window.scrollTo(0, 0);
  }

  function go(key) {
    if (key === 'tests') { location.assign('assessment.html'); return; }
    if (key==='desk') key='desk/'+window.officeRole;
    if (key === 'lab') { location.assign('sql-lab.html'); return; }
    const url = new URL(location.href);
    const index = roles.indexOf(key);
    url.searchParams.delete('path');
    if (index >= 0) url.searchParams.set('path', topics[index]);
    url.hash = index >= 0 ? 'study' : key;
    history.pushState({academy:true}, '', url);
    show();
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-back')) {
      if (history.state?.academy || (document.referrer && new URL(document.referrer).origin===location.origin && history.length>1)) history.back();
      else if(button.closest('[data-page^=sample]')) location.assign('assessment.html');
      else go('home');
    } else if (button.dataset.go) go(button.dataset.go);
    else if (button.hasAttribute('data-path')) root.querySelector('#study-title').textContent = button.textContent;
    else if (button.hasAttribute('data-answer')) {
      const section = button.closest('[data-page]');
      const [right, explanation] = answers[section.dataset.page];
      for (const item of section.querySelectorAll('[data-answer]')) item.setAttribute('aria-pressed', item === button);
      section.querySelector('.answer').textContent = (Number(button.dataset.answer) === right ? 'Correct. ' : 'Not quite. ') + explanation;
    }
  });
  document.querySelector('header a[href="#workspace"]')?.addEventListener('click', event => {
    event.preventDefault();
    go('workspace');
  });
  window.addEventListener('hashchange', show);
  show();
})();
