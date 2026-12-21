async function chooseAcademy(page,key){const menu=page.locator('.ac-mobile-nav select');if(await menu.isVisible())await menu.selectOption(key);else await page.locator('.pd-ac-nav [data-ac-go="'+key+'"]').click()}
async function chooseDashboard(page,key){const mobile=page.locator('.al-mobile-report select');if(await mobile.isVisible())await mobile.selectOption(key);else await page.locator('[data-demo="'+key+'"]').click()}
const {test,expect}=require('@playwright/test');
test.use({reducedMotion:'reduce'});
async function open(page,path){const r=await page.goto(path);expect(r.status()).toBe(200);await expect(page.locator('main h1:visible')).toBeVisible();}
test('essential: pages and local links',async({page})=>{
 const paths=['index.html','pages/services/services.html','pages/analytics/work.html','pages/company/about.html','pages/company/contact.html','pages/company/privacy.html','pages/academy/academy.html','pages/academy/learners.html','pages/academy/assessment.html','pages/academy/sql-lab.html','pages/insights/insights.html'];
 await page.setViewportSize({width:1920,height:1000});
 await open(page,'pages/insights/insights.html');
 const indexAlignment=await page.evaluate(()=>({header:document.querySelector('.site-header .navrow').getBoundingClientRect().left,title:document.querySelector('.insights-intro .wrap').getBoundingClientRect().left,listing:document.querySelector('.insights-index').getBoundingClientRect().left}));
 expect(Math.abs(indexAlignment.header-indexAlignment.title)).toBeLessThan(1);
 expect(Math.abs(indexAlignment.header-indexAlignment.listing)).toBeLessThan(1);
 const articlePaths=await page.locator('.insights-list article h2 a').evaluateAll(as=>as.map(a=>new URL(a.getAttribute('href'),location.href).pathname.split('/Data-consulting-business/').pop()));
 paths.push(...articlePaths);
 const links=new Set();
 for(const path of paths){await open(page,path);
 if(!path.endsWith('/assessment.html')&&!path.endsWith('/sql-lab.html')){
  const bounds=await page.evaluate(()=>{
   const header=document.querySelector('.site-header .navrow').getBoundingClientRect();
   const wraps=[...document.querySelectorAll('main .wrap, footer .wrap')].filter(el=>!el.closest('.pd-ac-content')&&!el.parentElement.closest('.wrap')&&el.getBoundingClientRect().width>0);
   return {width:header.width,left:header.left,wraps:wraps.map(el=>({left:el.getBoundingClientRect().left,width:el.getBoundingClientRect().width,className:el.className,wide:el.matches('#dashboards.analytics-wide > .wrap')}))};
  });
  expect(bounds.width,path).toBeCloseTo(1440,0);
  for(const item of bounds.wraps){
   const expectedWidth=item.wide?1600:bounds.width;
   const expectedLeft=bounds.left+(bounds.width-expectedWidth)/2;
   expect(Math.abs(item.left-expectedLeft),path+' '+item.className).toBeLessThan(1);
   expect(Math.abs(item.width-expectedWidth),path+' '+item.className).toBeLessThan(1);
  }
 }
 if(path.startsWith('pages/insights/')&&path!=='pages/insights/insights.html'){
  const alignment=await page.evaluate(()=>({header:document.querySelector('.site-header .navrow').getBoundingClientRect().left,article:document.querySelector('.editorial-story').getBoundingClientRect().left}));
  expect(Math.abs(alignment.header-alignment.article)).toBeLessThan(1);
  const reading=await page.evaluate(()=>({story:document.querySelector('.editorial-story').getBoundingClientRect(),aside:document.querySelector('.editorial-aside').getBoundingClientRect(),shell:document.querySelector('.editorial-shell').getBoundingClientRect(),bodyFont:parseFloat(getComputedStyle(document.querySelector('.editorial-body')).fontSize)}));
  expect(reading.story.width).toBeGreaterThanOrEqual(1000);
  expect(reading.story.width).toBeLessThanOrEqual(1150);
  expect(Math.abs(reading.aside.right-reading.shell.right)).toBeLessThan(1);
  expect(reading.aside.left-reading.story.right).toBeLessThanOrEqual(49);
  expect(reading.bodyFont).toBe(18);
  await expect(page.locator('.editorial-mobile-toc')).toBeHidden();
  const blocks=page.locator('.editorial-body pre');
  const count=await blocks.count();
  if(count){
   await expect(page.locator('.article-code-frame')).toHaveCount(count);
   await expect(page.locator('.article-code-language').first()).not.toBeEmpty();
   await expect(page.locator('.article-code-copy').first()).toBeVisible();
   if(path.endsWith('point-in-time-correctness.html')){
    await expect(blocks.first().locator('.syntax-keyword').first()).toHaveText('SELECT');
    await expect(blocks.first().locator('code')).toContainText('FROM orders AS o');
   }
  }
 }
 for(const url of await page.locator('a[href],link[href],script[src]').evaluateAll(ns=>ns.map(n=>n.href||n.src).filter(u=>u&&u.startsWith(location.origin+'/Data-consulting-business/')).map(u=>u.split('#')[0])))links.add(url);}
 await Promise.all([...links].map(async url=>expect((await page.request.get(url)).status(),url).toBe(200)));
 for(const width of [820,390]){
  await page.setViewportSize({width,height:900});
  for(const path of ['index.html','pages/analytics/work.html','pages/academy/academy.html','pages/insights/insights.html','pages/insights/point-in-time-correctness.html']){
   await open(page,path);
   const alignment=await page.evaluate(()=>{const header=document.querySelector('.site-header .navrow').getBoundingClientRect();const content=document.querySelector('main .wrap').getBoundingClientRect();return {left:header.left,width:header.width,delta:Math.abs(header.left-content.left),widthDelta:Math.abs(header.width-content.width)}});
   expect(alignment.left,path).toBeCloseTo(width<=680?16:20,0);
   expect(alignment.width,path).toBeCloseTo(width-2*(width<=680?16:20),0);
   expect(alignment.delta,path).toBeLessThan(1);
   expect(alignment.widthDelta,path).toBeLessThan(1);
   if(path.endsWith('/analytics/work.html')){
    const dashboard=await page.locator('#dashboards > .wrap').boundingBox();
    expect(dashboard.width,path).toBeCloseTo(alignment.width,0);
    expect(dashboard.x,path).toBeCloseTo(alignment.left,0);
   }
   if(path.endsWith('point-in-time-correctness.html')){
    const toc=page.locator('.editorial-mobile-toc');
    await expect(toc).toBeVisible();
    await expect(toc).not.toHaveAttribute('open','');
    await expect(page.locator('.editorial-aside')).toBeHidden();
    await toc.locator('summary').click();
    await expect(toc.locator('nav a').first()).toBeVisible();
    await toc.locator('summary').click();
   }
  }
 }
});
test('essential: navigation',async({page})=>{
 await open(page,'pages/academy/academy.html');await expect(page.locator('#journey, [data-page=paths], [data-page=study]')).toHaveCount(0);
 await open(page,'index.html');
 await expect(page.locator('#integrations .pd-section-head a')).toHaveAttribute('href','pages/services/services.html#data-integration');
 await expect(page.locator('#services a[href$="#ongoing-data-partnership"]')).toBeVisible();
 const toggle=page.locator('.navtoggle');
 if(await toggle.isVisible()){await toggle.click();await expect(toggle).toHaveAttribute("aria-expanded","true");}
 const services=page.locator('.drop').filter({has:page.locator('summary').getByText('Services',{exact:true})});
 await services.locator('summary').click();const dashboards=services.getByRole('link',{name:'Dashboards & Analysis',exact:true});await expect(dashboards).toBeVisible();await dashboards.click();await expect(page).toHaveURL(/services\.html#dashboards-analysis$/);
 await expect(page.locator("#interactive-services")).toBeVisible();
 if(await toggle.isVisible()){await toggle.click();await expect(toggle).toHaveAttribute("aria-expanded","true");}
 await expect(page.locator('#nav summary').filter({hasText:'Academy'})).toHaveCount(0);
 await page.locator('#nav').getByRole('link',{name:'Academy',exact:true}).click();
 await expect(page).toHaveURL(/academy\/academy\.html$/);
 await expect(page.getByRole('heading',{name:'Build skills that matter at work.',exact:true})).toBeVisible();
 await page.click('.tile[data-go=tests]');
 await expect(page.locator('#extra-filters')).toBeHidden();
 await page.click('#custom-toggle');
 await expect(page.locator('#academy-home')).toBeHidden();
 await expect(page.locator('#reading')).toBeHidden();
 await page.click('#reading-toggle');
 await expect(page.locator('#reading')).toBeVisible();
 await expect(page.locator('.practice-nav')).toHaveCount(0);await expect(page.locator('#courses a')).toHaveCount(19);
 await expect(page).toHaveURL(/academy\/assessment\.html$/);
 await expect(page.locator('#start-session')).toBeEnabled();await expect(page.locator('#setup-progress')).toHaveCount(0);
 const counts=await page.evaluate(()=>({total:window.prodeltaQuestionBank.length,beginner:window.prodeltaQuestionBank.filter(q=>q.difficulty==='beginner').length}));
 expect(counts.total).toBeGreaterThanOrEqual(110);
 expect(await page.evaluate(()=>window.prodeltaQuestionBank.every(q=>['sql','engineering','analytics','dbt'].includes(q.topic)))).toBe(true);
 await expect(page.locator('#catalog-count')).toContainText('20 randomly selected questions per session');
 await page.locator('#difficulty-select').selectOption('beginner');await expect(page.locator('#catalog-count')).toContainText(counts.beginner<20?'fewer than 20 questions':'20 randomly selected questions per session');
 await page.locator('#difficulty-select').selectOption('all');
 await expect(page.locator('#question-limit')).toHaveCount(0);
 await expect(page.locator('#catalog-count')).toContainText('20 randomly selected questions per session');
 await expect(page.locator('.coverage-topic')).toHaveCount(8);
 const coverageHeight=await page.locator('#topic-library').evaluate(el=>el.clientHeight);
 expect(await page.locator('#topic-library').evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
 await page.locator('#topic-select').selectOption('engineering');await page.locator('#difficulty-select').selectOption('advanced');
 await expect(page.locator('.coverage-topic')).toHaveCount(1);await expect(page.locator('.coverage-level')).toHaveCount(1);
 expect(await page.locator('#topic-library').evaluate(el=>el.clientHeight)).toBeLessThanOrEqual(coverageHeight);
 await expect(page.locator('.coverage-skills p').first()).not.toBeEmpty();
 await expect(page.locator('#topic-library')).toContainText('Watermarks and streaming semantics');
 await expect(page.locator('#recommended-learning')).toContainText('Working with CDC and streaming data');
 await expect(page.locator('#recommended-learning')).not.toContainText('Revenue is not profit');
 await expect(page.locator('#topic-select option[value=analytics], #test-topic option[value=analytics], a[href$="#sample2"]')).toHaveCount(2);
 await page.locator('#topic-select').selectOption('sql');await page.locator('#difficulty-select').selectOption('beginner');
 await expect(page.locator('#recommended-learning')).toContainText('SQL Lab');
 await expect(page.locator('#recommended-learning')).not.toContainText('Revenue is not profit');
 await page.locator('#topic-select').selectOption('all');await page.locator('#difficulty-select').selectOption('all');
 await page.locator('#start-session').click();
 await expect(page.locator('#navigator button')).toHaveCount(Math.min(counts.total,20));
 const target=await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('prodelta-assessment-v1'));const index=s.ids.findIndex(id=>window.prodeltaQuestionBank.find(q=>q.id===id).type==='single');const q=window.prodeltaQuestionBank.find(q=>q.id===s.ids[index]);return {index,wrong:q.options.findIndex((_,i)=>!q.key.includes(i))};});
 await page.locator('#navigator button').nth(target.index).click();
 await page.locator('#question input[data-choice="'+target.wrong+'"]').check();
 await page.locator('.guidance-hint summary').click();await expect(page.locator('.guidance-hint p')).toBeVisible();
 await expect(page.locator('#question [data-outcome]')).toHaveCount(0);
 await page.locator('#check-answer').click();
 const wrongAnswer=page.locator('#question [data-outcome="wrong"]'),rightAnswer=page.locator('#question [data-outcome="correct"]');
 await expect(wrongAnswer).toHaveCSS('background-color','rgb(252, 235, 237)');
 await expect(rightAnswer).toHaveCSS('background-color','rgb(232, 245, 237)');
 await page.locator('.theme-switch').click();
 await expect(wrongAnswer).toHaveCSS('background-color','rgb(67, 40, 46)');
 await expect(rightAnswer).toHaveCSS('background-color','rgb(32, 61, 48)');
 await page.locator('.theme-switch').click();
 await page.locator('#flag').click();await expect(page.locator('#flag')).toHaveAttribute('aria-pressed','true');
 await page.locator('#back-to-setup').click();await expect(page.locator('#exam-start')).toBeVisible();await page.locator('#resume-session').click();await page.reload();await page.locator('#resume-session').click();await expect(page.locator('#flag')).toHaveAttribute('aria-pressed','true');
 await page.locator('#finish').click();await page.locator('#confirm-submit').click();
 await expect(page.locator('.learn-review li')).toHaveCount(1);await expect(page.locator('#result')).toContainText((Math.min(counts.total,20)-1)+' unanswered');
 await page.getByRole('button',{name:'Correct (0)',exact:true}).click();await expect(page.locator('.review-item:visible')).toHaveCount(0);
 await page.getByRole('button',{name:'Incorrect (1)',exact:true}).click();await expect(page.locator('.review-item:visible')).toHaveCount(1);
 await chooseAcademy(page,'home');
 await page.waitForURL('**/academy.html*',{waitUntil:'load'});
 await page.click('.tile[data-go=lab]');
 await expect(page.locator('#sql-task-list button')).toHaveCount(26);
 await page.locator('#sql-level').selectOption('intermediate');
 await expect(page.locator('#sql-task-list button')).toHaveCount(10);
 await page.locator('#sql-level').selectOption('beginner');await expect(page.locator('#sql-task-list button')).toHaveCount(8);
 await page.locator('#sql-level').selectOption('advanced');await expect(page.locator('#sql-task-list button')).toHaveCount(8);
 await page.locator('#sql-hint-panel summary').click();await expect(page.locator('#sql-solution')).toBeHidden();
 await page.locator('#sql-editor').fill('WITH ranked AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY order_id ORDER BY updated_at DESC,ingested_at DESC,event_id DESC) AS rn FROM order_events) SELECT order_id,customer_id,ordered_at FROM ranked WHERE rn=1 AND status=\'completed\';');
 await page.locator('#sql-check').click();await expect(page.locator('#sql-status')).toContainText('matched both dataset variants',{timeout:15000});
 await expect(page.locator('#sql-output tbody tr')).toHaveCount(56);
});
test('essential: mobile layout',async({page})=>{await page.setViewportSize({width:390,height:844});for(const path of ['index.html','pages/services/services.html','pages/company/contact.html','pages/analytics/work.html','pages/academy/academy.html','pages/academy/learners.html','pages/academy/assessment.html','pages/academy/sql-lab.html','pages/insights/insights.html']){await open(page,path);expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);}});
test('essential: theme switch',async({page})=>{await open(page,'index.html');await page.locator('.theme-switch').click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await open(page,'pages/academy/assessment.html');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.locator('.theme-switch').click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');});
test('essential: contact form (mocked)',async({page})=>{await open(page,'pages/company/contact.html');const form=page.locator('#inquiry');expect(await form.evaluate(f=>f.checkValidity())).toBe(false);await form.locator('[name=email]').fill('test@example.com');await form.locator('[name=question]').fill('Test inquiry');await page.route(await form.getAttribute('action'),r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true}'}));await form.locator('button[type=submit]').click();await expect(form.locator('[name=email]')).toHaveValue('');});
test('essential: dashboard',async({page})=>{await open(page,'pages/analytics/work.html');const lab=page.locator('[data-lab]');await chooseDashboard(page,'profit');await expect(lab.locator('.labmetric')).toHaveCount(4);await lab.locator('[data-period]').selectOption('first');await expect(lab.locator('[data-results]')).not.toContainText(/NaN|Infinity|undefined/);});


test('essential: service-specific delivery steps and mobile deep links', async ({page})=>{
  const url = 'pages/services/services.html';
  await open(page, url + '#dashboards-analysis');
  await expect(page.locator('.offer-detail')).toHaveCount(4);
  const choices = page.locator('#choices button');
  await expect(choices).toHaveCount(4);
  const tasks = new Set();
  for (const service of await choices.all()) {
    await service.click();
    await expect(service).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('.offer-detail:visible')).toHaveCount(1);
    await expect(page.locator('.offer-detail:visible dd')).toHaveCount(4);
    const detail=page.locator('#delivery-details');
    if(!(await detail.evaluate(el=>el.open)))await detail.locator('summary').click();
    const rows=detail.locator('.sv-detail-row');
    await expect(rows).toHaveCount(6);
    for(const row of await rows.all()){
      await expect(row.locator('p')).toHaveCount(3);
      tasks.add(await row.locator('p').first().innerText());
    }
  }
  expect(tasks.size).toBe(24);
  await page.setViewportSize({width:390,height:850});
  await expect(choices).toHaveCount(4);
  for(const choice of await choices.all())await expect(choice).toBeVisible();
  await choices.nth(2).click();
  await expect(page).toHaveURL(/#data-integration$/);
  await page.reload();
  await expect(choices.nth(2)).toHaveAttribute('aria-pressed','true');
  await page.locator('#delivery-details summary').click();
  await expect(page.locator('.sv-detail-row').nth(2)).toContainText('workflow diagram');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('essential: Academy workspace, technical projects and coaching inquiries', async ({page})=>{
  const home = 'pages/academy/academy.html';
  await open(page,home);
  await expect(page.locator('#challenge')).toHaveAttribute('href',/sql-lab.html\?task=sql-\d{3}/);
  await expect(page.locator('[data-go=paths], [data-go=study], #my-path')).toHaveCount(0);
  await open(page,home+'?path=analytics#study');
  await expect(page.locator('[data-page=workspace]')).toBeVisible();
  await expect(page.locator('#skills')).not.toContainText('Business analytics');
  await open(page,'pages/academy/sql-lab.html');
  await expect(page.locator('.pd-ac-practical, #today-task, .pd-ac-lab-tabs')).toHaveCount(0);
  for(const [i,topic] of ['sql','engineering'].entries()){
    await open(page,'pages/academy/learners.html?project='+topic);
    await expect(page.locator('[data-project]')).toHaveCount(2);
    await expect(page.locator('[data-project]').nth(i)).toHaveAttribute('aria-pressed','true');
    await page.fill('#answer','0');
    await page.locator('#check-answer button').click();
    await expect(page.locator('#result')).toContainText('Try again');
    await page.fill('#answer',['210','100'][i]);
    await page.locator('#check-answer button').click();
    await expect(page.locator('#result')).toContainText('Correct');
    await page.locator('#return').click();
    await expect(page.locator('#sql-editor')).toBeVisible();
  }
  await open(page,home);
  await page.setViewportSize({width:360,height:800});
  await page.locator('.navtoggle').click();
  await page.locator('#nav').getByRole('link',{name:'Academy',exact:true}).click();
  await expect(page.locator('#nav')).toBeHidden();
  await page.locator('.tile[data-go=interviews]').click();
  await expect(page.locator('#interviews')).toBeInViewport();
  for(const [i,minutes] of ['30','60'].entries()){
    if(i) await open(page,home+'#interviews');
    const inquiry=page.locator('#interviews').getByRole('link',{name:new RegExp('Request '+minutes+' minutes')});
    await expect(inquiry).toHaveAttribute('href',new RegExp('contact\\.html\\?topic='+['practice','simulation'][i]+'#inquiry$'));
    await inquiry.click();
    await expect(page.locator('#inquiry select')).toHaveValue(new RegExp(minutes+' min'));
    await expect(page.locator('#inquiry h3')).toContainText('Request an interview session');
    await expect(page.locator('#inquiry [name=business]')).toBeHidden();
    await page.selectOption('#inquiry select','Dashboards & Analysis');
    await expect(page.locator('#inquiry [name=business]')).toBeVisible();
    await expect(page.locator('#inquiry h3')).toHaveText('Describe your business needs');
  }
});

test('essential: browse Insights by topic and search',async({page})=>{
  await open(page,'pages/insights/insights.html');
  await page.locator('[data-topic=business]').click();
  await expect(page.locator('[data-category=engineering]:visible')).toHaveCount(0);
  await page.locator('#search-stories').fill('profit');
  await expect(page.locator('.insights-list article:visible').first()).toBeVisible();
  await page.locator('#search-stories').fill('zzz-no-result');
  await expect(page.locator('#empty-list')).toBeVisible();
  await page.locator('#search-stories').clear();
  await page.locator('[data-topic=""]').click();
  await expect(page.locator('[data-category=engineering]').first()).toBeVisible();
});

test('Academy sample feedback, history and workspace example', async ({page})=>{
  await open(page,'pages/academy/academy.html');
  await page.click('.tile[data-go=tests]');
  for(const [i,answer] of [1,2].entries()){
    await page.click('a[href="academy.html#sample'+i+'"]');
    await page.click('[data-answer="'+answer+'"]:visible');
    await expect(page.locator('.answer:visible')).toContainText('Correct.');
    await page.click('[data-back]:visible');
    await expect(page.locator('#courses')).toBeVisible();
  }
  await chooseAcademy(page,'home');
  await chooseAcademy(page,'interviews');
  await page.locator('.pd-ac-interview-links [data-go=scorecard]').click();
  await expect(page.locator('[data-page=scorecard]')).toBeVisible();
  await page.click('[data-back]:visible');
  await expect(page.locator('[data-page=interviews]')).toBeVisible();
  await expect(page.locator('[data-go=board]')).toHaveCount(0);
});

test('Academy practice catalogue, daily SQL and virtual week', async ({page})=>{
  const home='pages/academy/academy.html';
  await open(page,home);
  await expect(page.locator('#daily, .ac-quick')).toHaveCount(0);
  await page.click('.tile[data-go=office]');
  await page.click('[data-go=week]:visible');
  await expect(page.locator('#advance')).toBeHidden();
  for(const [i,pick] of [1,0,2,1,2].entries()){
    await page.locator('#decisions button').nth(pick).click();
    await expect(page.locator('#coach')).toContainText('Correct');
    if(i===1)await page.reload();
    else if(i<4)await page.click('#advance');
  }
  await expect(page.locator('#week-count')).toContainText('5 correct');
  const result=page.waitForEvent('download');
  await page.click('#export-week');
  expect((await result).suggestedFilename()).toBe('North-Market-practice.txt');
  await chooseAcademy(page,'home');
  await page.click('.tile[data-go=tests]');
  await page.fill('#search-tests','SQL');
  await page.selectOption('#test-mode','exam');
  await page.click('#filter-toggle');
  await page.selectOption('#test-level','beginner');
  await page.click('#courses a[href*="course=basics"]');
  await expect(page.locator("#session-title")).toHaveText("SQL Fundamentals");
  await expect(page.locator("#timer")).toContainText(/19:|20:/);
});

test('Academy notebook retains wrong answers until a successful retry',async({page})=>{
  await open(page,'pages/academy/assessment.html?topic=sql&difficulty=beginner');
  await page.click('#start-session');
  const target=await page.evaluate(()=>{
    const ids=JSON.parse(localStorage.getItem('prodelta-assessment-v1')).ids;
    const questions=ids.map(id=>window.prodeltaQuestionBank.find(q=>q.id===id));
    const index=questions.findIndex(q=>q.type==='single');
    return {index,right:questions[index].key[0]};
  });
  await page.locator('#navigator button').nth(target.index).click();
  for(const correct of [false,true]){
    const pick=correct?target.right:Number(target.right===0);
    await page.locator('#question input[data-choice="'+pick+'"]').check();
    await page.click('#finish');
    await page.click('#confirm-submit');
    await page.click('#result a[href="academy.html#workspace"]');
    await expect(page.locator('#mistakes details')).toHaveCount(correct?0:1);
    await expect(page.locator('#history .line')).toHaveCount(correct?2:1);
    if(!correct){
      await page.click('#retry');
      await page.getByText('Retry 1 missed question',{exact:true}).click();
    }
  }
});

test('Academy catalogue launches real sets, records scores and counts unique achievements',async({page})=>{
  const url='pages/academy/assessment.html';
  await open(page,url);
  await expect(page.locator('#courses a')).toHaveCount(19);
  await page.click('[data-kind=mock]');
  await page.click('#filter-toggle');
  await page.selectOption('#test-access','pro');
  await page.selectOption('#test-time','60');
  await expect(page.locator('#courses a')).toHaveCount(1);
  await page.click('#courses a');
  await expect(page.locator('#navigator button')).toHaveCount(50);
  page.once('dialog',dialog=>dialog.accept());
  await page.click('#back-to-setup');await page.click('#clear-tests');
  await page.click('#courses a[href*="course=joins"]');
  await expect(page.locator('#navigator button')).toHaveCount(10);
  const choice=await page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('prodelta-assessment-v1'));
    const all=window.prodeltaQuestionBank;
    const index=state.ids.findIndex(id=>all.find(q=>q.id===id).type==='single');
    return [index,all.find(q=>q.id===state.ids[index]).key[0]];
  });
  await page.locator('#navigator button').nth(choice[0]).click();
  await page.locator('#question input[data-choice="'+choice[1]+'"]').check();
  await page.click('#finish');await page.click('#confirm-submit');
  await page.click('#result a[href="academy.html#workspace"]');
  await expect(page.locator('#xp')).toHaveText('2 XP');
  await expect(page.locator('#streak')).toHaveText('1 day');
  await page.click('.competition summary');
  await expect(page.locator('#peer-form')).toHaveCount(0);
  await expect(page.locator('[data-page=workspace] [data-go=round]')).toHaveCount(0);
  await chooseAcademy(page,'round');
  await expect(page.locator('#round-status')).toBeVisible();
  await chooseAcademy(page,'workspace');
  await page.click('[data-page=workspace] [data-go=tests]');
  await expect(page.locator('#courses a[href*="course=joins"]')).toContainText('Last score 1/10');
});

test('Academy validates every assessment, XP, badges and streak',async({page})=>{
  await open(page,'pages/academy/academy.html#workspace');
  const counts=await page.evaluate(()=>{
    const {extra,courses}=window.academyCatalog;
    const bank=window.prodeltaQuestionBank.concat(extra);
    const sizes={};
    for(const c of courses){
      if(new Set(c.questions).size!==c.questions.length)throw Error(c.id);
      for(const id of c.questions){
        const q=bank.find(q=>q.id===id);
        if(!q?.explanation||!q.key.every(i=>q.options[i]))throw Error(id);
      }
      sizes[c.id]=c.questions.length;
    }
    const p=window.academyProgress;
    const c=courses.find(c=>c.id==='optimise');
    const qs=c.questions.map(id=>bank.find(q=>q.id===id));
    const yes=()=>true;
    p.record(qs,'practice',yes,yes,c);
    p.record(qs,'practice',yes,yes,c);
    p.change(d=>{const day=d.days[0];for(let i=1;i<7;i++)d.days.push(day-i)});
    window.renderPracticeWorkspace();
    return sizes;
  });
  expect(counts).toMatchObject({basics:15,joins:10,windows:15,ctes:15,optimise:20,contracts:10,normal:10,warehouse:20,senior:20,analyst:50});
  expect(counts).not.toHaveProperty('kpi');
  expect(counts).not.toHaveProperty('case');
  await expect(page.locator('#xp')).toHaveText('40 XP');
  await expect(page.locator('#badges')).toContainText('SQL Expert');
  await expect(page.locator('#streak')).toHaveText('7 days');
});

test('Virtual Workplace validates queries and exports a briefing for every employer',async({page})=>{
  test.setTimeout(110000);
  const cases=[
    ['SELECT month,sum(amount) FROM orders GROUP BY month ORDER BY month',"SELECT month,sum(amount) FROM orders WHERE status='paid' GROUP BY month ORDER BY month",'1150 and 850'],
    ['SELECT segment,count(*) FROM invoices WHERE days_late>30 GROUP BY segment ORDER BY segment','SELECT segment,sum(balance) FROM invoices WHERE days_late>30 GROUP BY segment ORDER BY 2 DESC','900 and 250'],
    ['SELECT event_id,count(*) FROM scans GROUP BY event_id HAVING count(*)>1 ORDER BY event_id',"SELECT count(*),count(DISTINCT parcel) FROM scans WHERE state='delivered'",'4 and 2'],
    ['SELECT channel,sum(orders) FROM campaigns GROUP BY channel ORDER BY 2 DESC','SELECT channel,sum(spend)*1.0/sum(orders) FROM campaigns GROUP BY channel ORDER BY 2','15 and 25']
  ];
  await open(page,'pages/academy/academy.html');
  await expect(page.locator('.practice-nav')).toHaveCount(0);
  await page.click('.tile[data-go=office]');
  for(const [i,answers] of cases.entries()){
    await page.locator('#roles button').nth(i).click();
    await expect(page.locator('#people')).toContainText('Manager');
    await expect(page.locator('#request')).not.toBeEmpty();
    await page.click('#inspect');
    await page.click('#deliver');
    await expect(page.locator('#manager')).toContainText('columns');
    for(const [day,sql] of answers.slice(0,2).entries()){
      if(day===1)await page.click('#inspect');
      if(i===0&&day===1){
        await page.fill('#query','SELECT month, amount AS paid_revenue FROM orders WHERE id != 5 ORDER BY 1, 2 ASC');
        await page.click('#deliver');
        await expect(page.locator('#manager')).toContainText('4 rows. The team needs 2');
        await expect(page.locator('#manager')).toContainText('GROUP BY month');
        await page.fill('#query','SELECT month, SUM(amount) FROM orders WHERE id != 5 GROUP BY month ORDER BY month');
        await page.click('#deliver');
        await expect(page.locator('#manager')).toContainText('when new records arrive');
      }
      await page.fill('#query',sql);
      await page.click('#deliver');
      await expect(page.locator('#next-mail')).toBeVisible({timeout:10000});
      await page.click('#next-mail');
    }
    await page.reload();
    await page.click('#send-memo');
    await expect(page.locator('#manager')).toContainText('figures are already attached');
    await page.selectOption('#decision','0');
    await page.fill('#memo','Please check the source records.');
    await page.click('#send-memo');
    await expect(page.locator('#manager')).toContainText('Week in review');
    await expect(page.locator('#reply')).toBeVisible();
    await expect(page.locator('#metrics strong')).toHaveCount(3);
    const download=page.waitForEvent('download');
    await page.click('#portfolio');
    expect((await download).suggestedFilename()).toContain('practice-report.txt');
  }
  await page.locator('#roles button').first().click();
  await expect(page.locator('#roles')).toContainText('Review work');
});

test('Diagnostic answers, saved plan, SQL Lab redirect and glossary',async({page})=>{
  await open(page,'pages/academy/assessment.html?course=diagnostic');
  await expect(page.locator('#navigator button')).toHaveCount(10);
  const ids=await page.evaluate(()=>JSON.parse(localStorage.getItem('prodelta-assessment-v1')).ids);
  for(const [id,value] of [['applied-0','having'],['applied-1','6'],['applied-match',null]]){
    await page.locator('#navigator button').nth(ids.indexOf(id)).click();
    if(value)await page.fill('#question .typed-answer',value);
    else for(const [i,opt] of ['2','0','1'].entries())await page.locator('#question .match-row select').nth(i).selectOption(opt);
    await page.click('#check-answer');
    await expect(page.locator('#feedback')).toContainText('Correct');
  }
  await page.click('#finish');await page.click('#confirm-submit');
  await page.click('#result a[href="academy.html#plan"]');
  await expect(page.locator('.plan-row')).toHaveCount(7);
  await expect(page.locator('#plan-details')).toContainText('Data engineering 1/5');
  await expect(page.locator('#plan-details')).toContainText('SQL 2/5');
  await expect(page.locator('#plan-details')).not.toContainText('Business analytics');
  await page.locator('.plan-row input').first().check();
  await page.reload();
  await expect(page.locator('.plan-row input').first()).toBeChecked();
  await page.locator('.plan-row a').nth(2).click();
  await expect(page.locator('.workspace-exit')).toContainText('Study plan');
  await page.click('.workspace-exit');
  await expect(page.locator('.plan-row')).toHaveCount(7);
  await expect(page.locator('[data-go=library]')).toHaveCount(0);
  await page.goto('pages/academy/academy.html#library');
  await expect(page.locator('#sql-editor')).toBeVisible();
  await expect(page).toHaveURL(/sql-lab\.html$/);
  await expect(page.locator('#sql-editor')).toBeVisible();
  await page.goto('pages/academy/academy.html#game');
  for(let i=0;i<5;i++){
    await page.locator('#terms button').first().click();
    if(i<4)await page.click('#game-next');
  }
  await expect(page.locator('#game-next')).toHaveText('Play again');
});

test('Weekly mock interview and public opt-in board',async({page})=>{
  await page.addInitScript(()=>{Date.now=()=>Date.parse('2026-12-19T11:00:00Z')});
  await open(page,'pages/academy/academy.html#round');
  await page.click('#enter-round');
  await expect(page.locator('#navigator button')).toHaveCount(10);
  await expect(page.locator('#session-mode')).toContainText('Timed exam');
  await page.click('#finish');await page.click('#confirm-submit');
  await page.click('#result a[href="academy.html#round"]');
  await expect(page.locator('#round-history')).toContainText('2026-12-19');
  await expect(page.locator('#round-history a')).toHaveAttribute('href',/^mailto:/);
  await expect(page.locator('#round-results')).toContainText('No published scores');
  await page.route('**/standings.json',route=>route.fulfill({json:[{nickname:'A',score:4,week:'2026-12-19'},{nickname:'B',score:9,week:'2026-12-19'}]}));
  await page.reload();
  await expect(page.locator('#round-results li').first()).toHaveText('B · 9/10');
  await expect(page.locator('#enter-round')).toBeHidden();
  expect(await page.evaluate(()=>window.academyCatalog.roundAt(Date.parse('2026-12-21T11:00:00Z')).open)).toBe(false);
});

test('SQL lessons return to Academy and reveal answers after three failed submissions per task',async({page})=>{
  test.setTimeout(80000);
  await open(page,'pages/academy/sql-lab.html?task=sql-008&from=lessons');
  await expect(page.locator('#sql-task-title')).toContainText('Count distinct orders');
  await expect(page.locator('#sql-solution-panel')).toBeHidden();
  await page.fill('#sql-editor','SELECT 1');
  await page.click('#sql-run');
  await expect(page.locator('#sql-status')).toContainText('Preview only');
  await expect(page.locator('#sql-count')).toContainText('Submissions: 0');
  for(let i=1;i<=3;i++){
    await page.click('#sql-check');
    await expect(page.locator('#sql-count')).toContainText('Incorrect: '+i,{timeout:15000});
    if(i<3)await expect(page.locator('#sql-solution-panel')).toBeHidden();
  }
  await page.click('#sql-solution-panel summary');
  await expect(page.locator('#sql-solution')).toContainText('COUNT(DISTINCT');
  await page.reload();
  await expect(page.locator('#sql-count')).toContainText('Incorrect: 3');
  await page.locator('#sql-task-list button').first().click();
  await expect(page.locator('#sql-solution-panel')).toBeHidden();
  await page.click('#lesson-return');
  await expect(page).toHaveURL(/academy\.html$/);
  await open(page,'pages/academy/sql-lab.html');
  await page.click('header .brand');
  await expect(page).toHaveURL(/Data-consulting-business\/index.html$/);
});

test('Role exit, team reporting and assessment shortcuts have predictable return paths',async({page})=>{
  await open(page,'pages/academy/academy.html');
  await page.click('.tile[data-go=office]');
  await expect(page.locator('#work')).toBeVisible();
  await expect(page.locator('#roles button')).toHaveCount(4);
  await page.locator('#roles button').first().click();
  await chooseAcademy(page,'home');
  await expect(page.locator('.tile[data-go=office]')).toBeVisible();
  await page.click('.tile[data-go=office]');
  await page.locator('#roles button').first().click();
  for(let day=0;day<2;day++){
    await page.click('#forward');await page.click('#next-mail');
  }
  await page.click('#consult');
  await expect(page.locator('#context')).toContainText('agency');
  await page.click('#scenario summary');
  await page.locator('#assumption').fill('50');
  await expect(page.locator('#projection')).toContainText('€100.00');
  await page.selectOption('#decision','1');
  await page.reload();
  await expect(page.locator('#decision')).toHaveValue('1');
  await page.click('#send-memo');
  await expect(page.locator('#reply')).toContainText('€150');
  await chooseAcademy(page,'home');
  await page.click('.tile[data-go=tests]');
  await expect(page.locator('.catalog-actions a[href$="#library"]')).toHaveCount(0);
  await chooseAcademy(page,'lab');
  await expect(page.locator('#sql-editor')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#courses')).toBeVisible();
  for(const key of ['round']){
    await chooseAcademy(page,key);
    await chooseAcademy(page,'tests');
    await expect(page.locator('#courses')).toBeVisible();
  }
  await page.click('#open-flashcards');
  await page.locator('#flashcards button').first().click();
  await expect(page.locator('#courses')).toBeVisible();
});

test('essential: legacy dbt practice, recovery and timed review',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await open(page,'pages/academy/dbt.html');
  await expect(page.locator('h1')).toContainText('Engineering');
  const fits=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
  await fits();
  await page.click('[data-act=graph-2]');
  await expect(page.locator('.console')).toContainText('stg_orders+');
  await page.click('[data-act=daily]');
  const answer=async correct=>{
    if(await page.locator('.options input[type=checkbox]').count()){
      await page.check('[data-act=answer-0]');
      await page.check(correct?'[data-act=answer-1]':'[data-act=answer-2]');
      const check=page.locator('[data-act=check]');
      if(await check.count())await check.click();
    }else await page.click(correct?'[data-act=answer-0]':'[data-act=answer-1]');
  };
  await answer(false);
  await expect(page.locator('.feedback')).toBeVisible();
  await fits();
  await page.reload();
  await page.click('[data-act=daily]');
  await expect(page.locator('.feedback')).toBeVisible();
  await page.click('[data-view=review]');
  page.once('dialog',d=>d.accept());
  await page.click('[data-act=mistakes]');
  await answer(true);
  await page.click('[data-act=finish]');
  await expect(page.locator('#misses')).toHaveText('0');
  await expect(page.locator('[data-view=lab]')).toHaveCount(0);
  await fits();
  await page.click('[data-view=home]');
  await page.click('[data-act=exam]');
  await page.click('[data-act=begin]');
  await answer(true);
  await expect(page.locator('.feedback')).toHaveCount(0);
  await page.click('[data-act=flag]');
  await page.reload();
  await page.click('[data-act=exam]');
  await expect(page.locator('#clock')).toBeVisible();
  await expect(page.locator('[data-act=flag]')).toHaveText('Unflag');
  page.once('dialog',d=>d.accept());
  await page.click('[data-act=finish]');
  await expect(page.locator('h1')).toContainText('1 / 65');
  await expect(page.locator('#misses')).toHaveText('64');
});

test('dbt topic practice saves partial choices and grades the exact set',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await open(page,'pages/academy/dbt.html');
  const bank=await page.evaluate(()=>dbtBank);
  expect(bank.length).toBeGreaterThanOrEqual(300);
  expect(new Set(bank.map(q=>q.prompt)).size).toBe(bank.length);
  for(const q of bank){
    expect(new Set(q.choices).size).toBeGreaterThanOrEqual(4);
    expect(q.why.length).toBeGreaterThan(30);
  }
  await expect(page.locator('.line')).toHaveCount(8);
  const id=bank.findIndex(q=>q.topic===7&&q.correct);
  await page.evaluate(id=>localStorage.setItem('prodelta-dbt-v1',JSON.stringify({answers:{[id]:-1}})),id);
  await page.reload();
  await page.click('[data-act=topic-7]');
  await expect(page.getByRole('checkbox')).toHaveCount(4);
  await page.check('[data-act=answer-1]');
  await expect(page.locator('[data-act=check]')).toBeDisabled();
  await page.reload();
  await page.click('[data-act=daily]');
  await expect(page.locator('[data-act=answer-1]')).toBeChecked();
  await page.check('[data-act=answer-2]');
  await page.click('[data-act=check]');
  await expect(page.locator('.feedback')).toContainText('Incorrect');
  await expect(page.locator('.feedback')).toContainText(bank[id].why);
  await page.click('[data-view=review]');
  page.once('dialog',d=>d.accept());
  await page.click('[data-act=mistakes]');
  await page.check('[data-act=answer-1]');
  await page.check('[data-act=answer-0]');
  await page.click('[data-act=check]');
  await expect(page.locator('.feedback.good')).toBeVisible();
  await page.click('[data-act=finish]');
  await expect(page.locator('h1')).toContainText('1 / 1');
  await expect(page.locator('#misses')).toHaveText('0');
});

test('dbt mixed mock gives no partial credit and restores checked boxes',async({page})=>{
  await open(page,'pages/academy/dbt.html');
  await page.click('[data-act=exam]');
  await page.click('[data-act=begin]');
  const picks=await page.evaluate(()=>{
    const ids=JSON.parse(localStorage.getItem('prodelta-dbt-v1')).mock.ids;
    return {size:new Set(ids).size,topics:new Set(ids.map(i=>dbtBank[i].topic)).size,
      multi:ids.flatMap((id,index)=>dbtBank[id].correct?[index]:[])};
  });
  expect(picks.size).toBe(65);
  expect(picks.topics).toBe(8);
  expect(picks.multi.length).toBeGreaterThanOrEqual(8);
  const jump=async i=>{
    const navigator=page.locator('#app details').filter({has:page.locator('.jump')});
    await expect(navigator).toHaveCount(1);
    if(!(await navigator.evaluate(el=>el.open)))await navigator.locator('summary').click();
    await page.click('[data-act=jump-'+i+']');
  };
  await jump(picks.multi[0]);
  await page.check('[data-act=answer-0]');
  await expect(page.locator('#app details').filter({has:page.locator('.jump')}).locator('summary')).toContainText('0 answered');
  await page.reload();
  await page.click('[data-act=exam]');
  await expect(page.locator('[data-act=answer-0]')).toBeChecked();
  await jump(picks.multi[1]);
  await page.check('[data-act=answer-1]');
  await page.check('[data-act=answer-0]');
  await expect(page.locator('.feedback')).toHaveCount(0);
  await expect(page.locator('#app details').filter({has:page.locator('.jump')}).locator('summary')).toContainText('1 answered');
  page.once('dialog',d=>d.accept());
  await page.click('[data-act=finish]');
  await expect(page.locator('h1')).toContainText('1 / 65');
  await expect(page.locator('#misses')).toHaveText('64');
});

test('dbt dedicated forms stay separate and preserve scores after review',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await open(page,'pages/academy/dbt.html');
  const bank=await page.evaluate(()=>[dbtBank,...dbtExams.map(set=>set.flatMap(c=>c.items))]);
  expect(bank.map(a=>a.length)).toEqual([305,65,65,65]);
  expect(new Set(bank.flat().map(q=>q.prompt)).size).toBe(500);
  for(const form of bank.slice(1)){
    expect(new Set(form.map(q=>q.topic)).size).toBe(8);
    expect(form.some(q=>q.correct)).toBeTruthy();
    for(const q of form){
      expect(new Set(q.choices).size).toBe(4);
      expect(q.why.length).toBeGreaterThan(20);
    }
  }
  const act=name=>page.click('[data-act="'+name+'"]');
  const fits=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
  await act('form-0');
  await act('launch-0');
  await expect(page.locator('.case')).toContainText('refunds');
  await fits();
  await act('answer-0');
  await act('next');
  await page.reload();
  await act('form-0');
  await expect(page.locator('main')).toContainText('2 / 65');
  await expect(page.locator('.feedback')).toHaveCount(0);
  page.once('dialog',d=>d.accept());
  await act('finish');
  await expect(page.locator('h1')).toContainText('1 / 65');
  await act('readiness');
  await expect(page.locator('.skill')).toHaveCount(8);
  await expect(page.locator('h1')).toContainText('Below 65%');
  await fits();
  await act('plan');
  await expect(page.locator('.plan-day')).toHaveCount(7);
  await expect(page.locator('main')).toContainText('1 / 7 complete');
  await act('day-1');
  await page.reload();
  await act('plan');
  await expect(page.locator('main')).toContainText('2 / 7 complete');
  await act('past-0');
  await act('retry');
  await act('answer-0');
  await page.click('[data-view=home]');
  await act('past-0');
  await expect(page.locator('h1')).toContainText('1 / 65');
  await page.click('[data-view=home]');
  await act('form-1');
  await act('launch-1');
  await expect(page.locator('.case')).toContainText('payments');
  await page.evaluate(()=>{
    const key='prodelta-dbt-v1',state=JSON.parse(localStorage.getItem(key));
    state.mock.end=Date.now()-1;
    localStorage.setItem(key,JSON.stringify(state));
  });
  await page.reload();
  await act('past-1');
  await expect(page.locator('h1')).toContainText('0 / 65');
  await page.click('[data-view=home]');
  await act('form-2');
  await act('launch-2');
  await expect(page.locator('.case')).toContainText('Ledger');
});

test('Academy keeps previous scores separate from the new diagnostic',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('prodelta-practice-v1',JSON.stringify({
    history:[{date:Date.now(),course:'diagnostic',mode:'practice',scores:{
      sql:{right:4,total:5},engineering:{right:3,total:5},analytics:{right:5,total:5}
    }}],
    results:{diagnostic:{right:12,total:15}},mistakes:['ana-v2-002'],solved:[],week:[]
  })));
  await open(page,'pages/academy/academy.html#paths');
  await expect(page.locator('#history')).toContainText('12/15');
  await expect(page.locator('#skills')).toContainText('SQL · 4/5');
  await expect(page.locator('#skills')).not.toContainText('Business analytics');
  await expect(page.locator('#retry')).toBeHidden();
  await page.click('[data-page=workspace] [data-go=tests]');
  await open(page,'pages/academy/assessment.html?kind=diagnostic');
  const diagnostic=page.locator('#courses a[href*="course=diagnostic"]');
  await expect(diagnostic).toContainText('10 questions');
  await expect(diagnostic).not.toContainText('12/15');
});

test('essential: redesigned homepage content and interactive previews',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await open(page,'index.html');
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await expect(page.locator('#wavefield')).toBeVisible();
 await expect(page.locator('#services .pd-service')).toHaveCount(4);
 await expect(page.locator('#demo-stories .pd-explore-card h3')).toHaveText(['Analytics Lab','Academy','Insights']);
 await expect(page.locator('#integrations .arch-view')).toHaveCount(4);
 await expect(page.locator('#integrations .pd-tool-list:not([aria-hidden]) .pd-tool')).toHaveCount(13);
 await expect(page.locator('#faq details')).toHaveCount(6);
 const question=page.locator('#faq details').first();
 await expect(question).not.toHaveAttribute('open','');
 await question.locator('summary').click();await expect(question.locator('p')).toBeVisible();
 await page.locator('.demo-open').click();const dialog=page.locator('#dashboard-dialog');
 await expect(dialog).toBeVisible();
 await expect(dialog.locator('.preview-count')).toHaveText('01 / 09');
 for(const key of ['customers','reliability','profit','product','funnel','efficiency','plan','billing','sales']){
   await dialog.locator('.preview-next').click();await expect(dialog.locator('.hero-dashboard a.link')).toHaveAttribute('href',new RegExp('demo='+key+'#demo-'+key+'$'));
 }
 await dialog.locator('.demo-close').click();await expect(dialog).toBeHidden();
 await page.locator('.theme-switch').click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 expect(errors).toEqual([]);
});

for(const width of [1440,390])test('waterfalls reconcile with KPIs and preserve original chart views at '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.goto('pages/analytics/work.html#demo-profit');
 const lab=page.locator('[data-lab]'),choose=async(key)=>{
  const mobile=lab.locator('.al-mobile-report select');
  if(await mobile.isVisible())await mobile.selectOption(key);else await lab.locator('[data-demo="'+key+'"]').click();
 };
 const show=async(root)=>{await root.locator('[data-wf-view="waterfall"]').click();await expect(root.locator('.wf-chart')).toBeVisible()};
 const check=async(root,metric)=>{const actual=Number(await root.locator('.wf-chart').getAttribute('data-wf-final'));const expected=Number((await metric.textContent()).replace(/[^\d.-]/g,''));expect(actual).toBeCloseTo(expected,0);};
 const noOverflow=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 await show(lab);await check(lab,lab.locator('.labmetric strong').nth(2));
 await lab.locator('[data-month-filter]').selectOption('Jan');await check(lab,lab.locator('.labmetric strong').nth(2));await noOverflow();
 await choose('plan');await show(lab);await check(lab,lab.locator('.labmetric strong').nth(1));await noOverflow();
 await lab.locator('[data-wf-view="comparison"]').click();await expect(lab.locator('.trend-svg')).toBeVisible();
 await page.locator('[data-mode="calculators"]').click();
 const quote=page.locator('#pricing-calculator');await show(quote);await check(quote,quote.locator('[data-profit]'));
 await quote.locator('input[name="discount"]').fill('40');await check(quote,quote.locator('[data-profit]'));await noOverflow();
 await page.locator('[data-tool="calculator"]').click();
 const profit=page.locator('#calculator');await show(profit);await check(profit,profit.locator('#profit'));
 await profit.locator('[data-profit-preset="growth"]').click();await check(profit,profit.locator('#profit'));await noOverflow();
 await profit.locator('[data-wf-view="comparison"]').click();await expect(profit.locator('#costbars')).toBeVisible();
 await page.locator('[data-tool="cash-flow"]').click();const cash=page.locator('#cash-flow');await show(cash);
 await expect(cash.locator('.wf-chart')).toContainText('Closing cash');
 await cash.locator('[data-chart]').focus();await page.keyboard.press('End');
 await check(cash,cash.locator('[data-ending]'));await noOverflow();
 await cash.locator('[data-wf-view="comparison"]').click();await expect(cash.locator('[data-cash-bars]')).toBeVisible();
});

test('Academy unified subjects, certification and related reading',async({page})=>{
  await open(page,'pages/academy/assessment.html?subject=dbt');
  await expect(page.locator('[data-ac-subject=dbt]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#courses a')).toHaveCount(8);
  const counts=await page.evaluate(()=>({practice:window.academySubjects.bank.filter(q=>q.topic==='dbt'&&q.form==null).length,forms:[0,1,2].map(n=>window.academySubjects.bank.filter(q=>q.form===n).length)}));
  expect(counts).toEqual({practice:305,forms:[65,65,65]});
  await page.click('[data-kind=certification]');
  await expect(page.locator('#courses a')).toHaveCount(3);
  await page.click('#courses a[href*="course=dbt-mock-0"]');
  await expect(page.locator('#navigator button')).toHaveCount(65);
  const session=await page.evaluate(()=>JSON.parse(localStorage.getItem('prodelta-assessment-v1')));
  expect(session.mode).toBe('exam');
  expect(session.deadline-Date.now()).toBeGreaterThan(119*60000);
  expect(session.ids.every(id=>Number(id.slice(4))>=305&&Number(id.slice(4))<370)).toBe(true);
  await page.evaluate(()=>localStorage.removeItem('prodelta-assessment-v1'));
  await open(page,'pages/academy/assessment.html?course=analytics-reporting');
  const q=await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('prodelta-assessment-v1'));const id='analytics-v3-2';return {index:s.ids.indexOf(id),answer:window.prodeltaQuestionBank.find(q=>q.id===id).key[0]}});
  await page.locator('#navigator button').nth(q.index).click();
  await page.locator('#question input[data-choice="'+q.answer+'"]').check();
  await page.click('#check-answer');
  await expect(page.locator('#feedback .academy-feedback-resource a')).toHaveAttribute('href',/data-grain-before-joining/);
  await page.setViewportSize({width:390,height:850});
  await open(page,'pages/academy/academy.html');
  await page.selectOption('.ac-mobile-nav select','projects');
  await expect(page.locator('[data-page=projects] h1')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(392);
});

test('Academy shared site navigation, sidebar, direct interfaces and reference',async({page})=>{
  for(const path of ['pages/academy/academy.html','pages/academy/assessment.html','pages/academy/sql-lab.html','pages/academy/learners.html']){
    await open(page,path);
    await expect(page.locator('.site-header .nav a[href$="/insights/insights.html"]')).toHaveCount(1);
    await expect(page.locator('.pd-ac-nav [data-ac-go]')).toHaveCount(8);
    await expect(page.locator('footer.footer')).toHaveCount(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual((await page.viewportSize()).width+2);
  }
  await open(page,'pages/academy/academy.html');
  await expect(page.locator('.ac-destinations .tile')).toHaveCount(6);
  await expect(page.locator('.ac-quick, #daily')).toHaveCount(0);
  for(const width of [1440,1000,390]){
    await page.setViewportSize({width,height:900});
    const boxes=await page.locator('.ac-destinations .tile').evaluateAll(nodes=>nodes.map(n=>({width:n.getBoundingClientRect().width,start:getComputedStyle(n).gridColumnStart,end:getComputedStyle(n).gridColumnEnd})));
    expect(boxes.every(b=>Math.abs(b.width-boxes[0].width)<2&&b.start==='auto'&&b.end==='auto')).toBe(true);
  }
  await page.setViewportSize({width:1440,height:900});
  await chooseAcademy(page,'workspace');
  await expect(page.locator('[data-page=workspace] .study-links, [data-page=workspace] [data-go=game], [data-page=workspace] a[href*="flashcards"]')).toHaveCount(0);
  await expect(page.locator('[data-page=workspace] [data-go=plan]')).toBeVisible();
  await chooseAcademy(page,'home');
  await chooseAcademy(page,'office');
  await expect(page.locator('#roles button')).toHaveCount(4);
  await expect(page.locator('#request')).not.toBeEmpty();
  await page.locator('#roles button').nth(1).click();
  await expect(page.locator('#employer')).toHaveText('Baltic Finance');
  await chooseAcademy(page,'round');
  await expect(page.locator('#round-results')).toBeVisible();
  await expect(page.locator('#round-status')).toBeVisible();
  await chooseAcademy(page,'projects');
  await expect(page.locator('[data-page=projects] .pd-ac-project')).toHaveCount(2);
  await expect(page.locator('[data-page=projects] a[href*="learners.html"]')).toHaveCount(0);
  await chooseAcademy(page,'tests');
  await expect(page.locator('.pd-ac-assessment-tabs button')).toHaveCount(4);
  await expect(page.locator('#workspace-fullscreen')).toHaveCount(0);
  await expect(page.locator('.workspace-exit')).toBeHidden();
  const actionIds=await page.locator('.pd-ac-assessment-actions button').evaluateAll(nodes=>nodes.map(n=>n.id));
  expect(actionIds).toEqual(['resume-session','open-flashcards','reading-toggle']);
  const tabs=await page.locator('.pd-ac-assessment-tabs').boundingBox(), actions=await page.locator('.pd-ac-assessment-actions').boundingBox();
  expect(actions.y).toBeGreaterThanOrEqual(tabs.y+tabs.height-1);
  const flash=await page.locator('#open-flashcards').boundingBox(),coverage=await page.locator('#reading-toggle').boundingBox();
  expect(Math.abs(flash.y-coverage.y)).toBeLessThan(2);
  await page.locator('[data-kind=mock]').click();
  await expect(page.locator('#courses a')).toHaveCount(5);
  await page.locator('[data-kind=certification]').click();
  await expect(page.locator('#courses a')).toHaveCount(3);
  await page.locator('#custom-toggle').click();
  await expect(page.locator('#custom')).toBeVisible();
  await page.locator('[data-kind=quiz]').click();
  await expect(page.locator('#courses')).toBeVisible();
  await chooseAcademy(page,'lab');
  await expect(page.locator('#sql-editor')).toBeVisible();
  await expect(page.locator('.pd-ac-lab-tabs, #pd-ac-reference, #today-task, .pd-ac-practical')).toHaveCount(0);
  await expect(page.locator('#workspace-fullscreen')).toHaveCount(0);
  await expect(page.locator('.workspace-exit')).toBeHidden();
  await page.goto('pages/academy/sql-lab.html#reference');
  await expect(page.locator('#sql-editor')).toBeVisible();
  await expect(page).toHaveURL(/sql-lab\.html$/);
});
