const {test,expect}=require('@playwright/test');
test.use({reducedMotion:'reduce'});
async function open(page,path){const r=await page.goto(path);expect(r.status()).toBe(200);await expect(page.locator('main h1:visible')).toBeVisible();}
test('essential: pages and local links',async({page})=>{
 const paths=['index.html','pages/services/services.html','pages/analytics/work.html','pages/company/about.html','pages/company/contact.html','pages/company/privacy.html','pages/academy/academy.html','pages/academy/learners.html','pages/academy/assessment.html','pages/academy/sql-lab.html','pages/insights/insights.html'];
 const links=new Set();
 for(const path of paths){await open(page,path);for(const url of await page.locator('a[href],link[href],script[src]').evaluateAll(ns=>ns.map(n=>n.href||n.src).filter(u=>u&&u.startsWith(location.origin+'/Data-consulting-business/')).map(u=>u.split('#')[0])))links.add(url);}
 await Promise.all([...links].map(async url=>expect((await page.request.get(url)).status(),url).toBe(200)));
});
test('essential: navigation',async({page})=>{
 await open(page,'index.html');
 const toggle=page.locator('.navtoggle');
 if(await toggle.isVisible())await toggle.click();
 const services=page.locator('.drop').filter({has:page.locator('summary').getByText('Services',{exact:true})});
 await services.locator('summary').click();const dashboards=services.getByRole('link',{name:'Dashboards & Analysis',exact:true});await expect(dashboards).toBeVisible();await dashboards.click();await expect(page).toHaveURL(/services\.html#dashboards-analysis$/);
 const academy=page.locator('.drop').filter({has:page.locator('summary').getByText('Academy',{exact:true})});
 await academy.locator('summary').click();await academy.getByRole('link',{name:'For Learners',exact:true}).click();
 await expect(page).toHaveURL(/academy\/learners\.html$/);
 await page.locator('[data-flow="2"]').click();await expect(page.locator('#flow-title')).toHaveText('Meet ProDelta');
 await page.getByRole('link',{name:'Open assessments →'}).click();
 await expect(page).toHaveURL(/academy\/assessment\.html$/);
 await expect(page.locator('#start-session')).toBeEnabled();
 const counts=await page.evaluate(()=>({total:window.prodeltaQuestionBank.length,beginner:window.prodeltaQuestionBank.filter(q=>q.difficulty==='beginner').length}));
 await expect(page.locator('#catalog-count')).toContainText(counts.total+' available');
 await page.locator('#difficulty-select').selectOption('beginner');await expect(page.locator('#catalog-count')).toContainText(counts.beginner+' available');
 await page.locator('#difficulty-select').selectOption('all');
 await page.locator('#start-session').click();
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
 await page.reload();await page.locator('#resume-session').click();await expect(page.locator('#flag')).toHaveAttribute('aria-pressed','true');
 await page.locator('#finish').click();await page.locator('#confirm-submit').click();
 await expect(page.locator('.learn-review li')).toHaveCount(1);await expect(page.locator('#result')).toContainText((Math.min(counts.total,30)-1)+' unanswered');
 await page.getByRole('button',{name:'Correct (0)',exact:true}).click();await expect(page.locator('.review-item:visible')).toHaveCount(0);
 await page.getByRole('button',{name:'Incorrect (1)',exact:true}).click();await expect(page.locator('.review-item:visible')).toHaveCount(1);
 await page.locator('.workspace-exit').click();await page.getByRole('link',{name:'Open SQL Lab →'}).click();
 await page.locator('#sql-hint-panel summary').click();await expect(page.locator('#sql-solution')).toBeHidden();
 await page.locator('#sql-editor').fill('WITH ranked AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY order_id ORDER BY updated_at DESC,ingested_at DESC,event_id DESC) AS rn FROM order_events) SELECT order_id,customer_id,ordered_at FROM ranked WHERE rn=1 AND status=\'completed\';');
 await page.locator('#sql-check').click();await expect(page.locator('#sql-status')).toContainText('matched both dataset variants',{timeout:15000});
 await expect(page.locator('#sql-output tbody tr')).toHaveCount(56);
});
test('essential: mobile layout',async({page})=>{await page.setViewportSize({width:390,height:844});for(const path of ['index.html','pages/services/services.html','pages/company/contact.html','pages/analytics/work.html','pages/academy/academy.html','pages/academy/learners.html','pages/academy/assessment.html','pages/academy/sql-lab.html','pages/insights/insights.html']){await open(page,path);expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);}});
test('essential: theme switch',async({page})=>{await open(page,'index.html');await page.locator('.theme-switch').click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await open(page,'pages/academy/assessment.html');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.locator('.theme-switch').click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');});
test('essential: contact form (mocked)',async({page})=>{await open(page,'pages/company/contact.html');const form=page.locator('#inquiry');expect(await form.evaluate(f=>f.checkValidity())).toBe(false);await form.locator('[name=email]').fill('test@example.com');await form.locator('[name=question]').fill('Test inquiry');await page.route('https://formspree.io/f/mqpqoolj',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true}'}));await form.locator('button[type=submit]').click();await expect(form.locator('[name=email]')).toHaveValue('');});
test('essential: dashboard',async({page})=>{await open(page,'pages/analytics/work.html');const lab=page.locator('[data-lab]');await lab.locator('[data-demo="profit"]').click();await expect(lab.locator('.labmetric')).toHaveCount(4);await lab.locator('[data-period]').selectOption('first');await expect(lab.locator('[data-results]')).not.toContainText(/NaN|Infinity|undefined/);});

