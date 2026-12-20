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
    if (['margin','delivery'].includes(key)) {
      window.portfolio.open(key);
      key='studio';
    } else {
      window.portfolio.close();
      if(key==='studio')key='projects';
    }
    const current = pages.find(page => page.dataset.page === key) || pages[0];
    for (const page of pages) page.hidden = page !== current;
    if (current.dataset.page === 'study') {
      const index = topics.indexOf(topic);
      if (index >= 0 && paths[index].getAttribute('aria-pressed') !== 'true') paths[index].click();
      root.querySelector('#study-title').textContent = root.querySelector('[data-path][aria-pressed=true]').textContent;
    }
    if (current.dataset.page === 'workspace') window.renderPracticeWorkspace();
    const back=current.querySelector('[data-back]');
    if(back){
      const origin=new URLSearchParams(location.search).get('from');
      const parent=history.state?.parent || (origin==='assessments'?'tests':fallback[key]) || 'home';
      back.textContent='← '+(names[parent]||'Back');
      const duplicate=current.querySelector('.crumb [data-go="home"]');
      if(duplicate){
        duplicate.hidden=parent==='home';
        duplicate.previousElementSibling.hidden=duplicate.hidden;
      }
    }
    const heading = current.querySelector('h1');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    window.scrollTo(0, 0);
  }

  const fallback={studio:'projects',desk:'office',scorecard:'workspace',game:'workspace',plan:'workspace',study:'paths',sample0:'tests',sample1:'tests',sample2:'tests'};
  const names={projects:'Business projects',studio:'Project',home:'Academy home',tests:'Assessments',office:'All roles',workspace:'My workspace',paths:'Learning paths',interviews:'Interviews',plan:'Study plan'};
  function go(key,replace=false,lesson='') {
    if (key==='tests'||key==='lab'){
      const source=pages.find(page=>!page.hidden)?.dataset.page;
      const suffix=!replace&&['workspace','plan','interviews'].includes(source)?'?from='+source:'';
      location[replace?'replace':'assign']((key==='tests'?'assessment.html':'sql-lab.html')+suffix);
      return;
    }
    const parent=pages.find(page=>!page.hidden)?.dataset.page||'home';
    if(key===parent&&!lesson)return;
    if(key===history.state?.parent&&!lesson){history.back();return}
    if(key==='desk')key='desk/'+window.officeRole;
    const url=new URL(location.href);
    const index=roles.indexOf(key);
    url.search='';
    if(lesson)url.searchParams.set('lesson',lesson);
    if(index>=0)url.searchParams.set('path',topics[index]);
    url.hash=index>=0?'study':key;
    if(url.href===location.href)return;
    const depth=history.state?.depth||0;
    if(key==='home'&&depth&&history.state.root==='home'){
      history.go(-depth);
      return;
    }
    if(replace||key==='home')history.replaceState(null,'',url);
    else history.pushState({parent,depth:depth+1,root:history.state?.root||parent},'',url);
    show();
  }

  root.addEventListener('click', event => {
    const link=event.target.closest('a');
    if(link&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){
      const target=new URL(link.href,location.href);
      const source=link.closest('[data-page]')?.dataset.page;
      if(target.origin===location.origin&&/\/(assessment|sql-lab)\.html$/.test(target.pathname)&&['workspace','plan','round','study'].includes(source)){
        target.searchParams.set('from',source);
        link.href=target.href;
      }
      if(target.origin===location.origin&&target.pathname===location.pathname&&target.hash){
        event.preventDefault();
        const key=target.hash.slice(1);
        go(key,false,target.searchParams.get('lesson'));
        return;
      }
    }
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-back')) {
      const page=button.closest('[data-page]').dataset.page;
      const origin=new URLSearchParams(location.search).get('from');
      if(history.state?.parent)history.back();
      else if(origin==='assessments'||page.startsWith('sample')){
        if(document.referrer&&new URL(document.referrer).pathname.endsWith('/assessment.html')&&history.length>1)history.back();
        else go('tests',true);
      }else go(fallback[page]||'home',true);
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
  window.addEventListener('popstate', show);
  show();
})();
