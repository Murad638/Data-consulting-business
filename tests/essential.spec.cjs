const {test,expect}=require('@playwright/test');
test.use({reducedMotion:'reduce'});
async function open(page,path){const r=await page.goto(path);expect(r.status()).toBe(200);await expect(page.locator('main h1')).toBeVisible();}
test('essential: pages and local links',async({page})=>{
 const paths=['index.html','pages/services/services.html','pages/analytics/work.html','pages/company/about.html','pages/company/contact.html','pages/company/privacy.html','pages/services/consulting.html','pages/services/engineering.html','pages/services/intelligence.html','pages/services/automation.html','pages/services/modelling.html','pages/services/partnership.html'];
 const links=new Set();
 for(const path of paths){await open(page,path);for(const url of await page.locator('a[href],link[href],script[src]').evaluateAll(ns=>ns.map(n=>n.href||n.src).filter(u=>u&&u.startsWith(location.origin+'/Data-consulting-business/')).map(u=>u.split('#')[0])))links.add(url);}
 await Promise.all([...links].map(async url=>expect((await page.request.get(url)).status(),url).toBe(200)));
});
test('essential: navigation',async({page})=>{
 await open(page,'index.html');
 const toggle=page.locator('.navtoggle');
 if(await toggle.isVisible())await toggle.click();
 await page.locator('.drop summary').click();await expect(page.locator('.dropmenu a').first()).toBeVisible();await page.locator('.dropmenu a').first().click();await expect(page).toHaveURL(/services\.html$/);});
test('essential: mobile layout',async({page})=>{await page.setViewportSize({width:390,height:844});for(const path of ['index.html','pages/services/services.html','pages/company/contact.html','pages/analytics/work.html']){await open(page,path);expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);}});
test('essential: theme switch',async({page})=>{await open(page,'index.html');await page.locator('.theme-switch').click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.locator('.theme-switch').click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');});
test('essential: contact form (mocked)',async({page})=>{await open(page,'pages/company/contact.html');const form=page.locator('#inquiry');expect(await form.evaluate(f=>f.checkValidity())).toBe(false);await form.locator('[name=email]').fill('test@example.com');await form.locator('[name=question]').fill('Test inquiry');await page.route('https://formspree.io/f/mqpqoolj',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true}'}));await form.locator('button[type=submit]').click();await expect(form.locator('[name=email]')).toHaveValue('');});
test('essential: dashboard',async({page})=>{await open(page,'pages/analytics/work.html');const lab=page.locator('[data-lab]');await lab.locator('[data-demo="profit"]').click();await expect(lab.locator('.labmetric')).toHaveCount(4);await lab.locator('[data-period]').selectOption('first');await expect(lab.locator('[data-results]')).not.toContainText(/NaN|Infinity|undefined/);});

test('essential: homepage process and benefits share one responsive section',async({page})=>{
 await open(page,'index.html');
 const section=page.locator('section.home-approach');
 await expect(section).toHaveCount(1);
 await expect(section.locator('.home-process-list > li')).toHaveCount(6);
 await expect(section.locator('.home-why-item')).toHaveCount(6);
 await expect(page.locator('section.home-why')).toHaveCount(0);
 await expect(section.getByRole('link',{name:'Request a free sample'})).toBeVisible();
 await expect(section.getByRole('link',{name:'See what is possible'})).toBeVisible();
 await expect(section.getByRole('link',{name:'Explore ongoing partnership'})).toBeVisible();
 for(const width of [1280,768,390]){
  await page.setViewportSize({width,height:844});
  const columns=await section.locator('.home-approach-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(width>900?2:1);
  const benefits=await section.locator('.home-why-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(benefits).toBe(width>600?2:1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 }
});

test('essential: homepage about introduction aligns with the content grid in both themes',async({page})=>{
 await open(page,'index.html');
 const section=page.locator('section.home-about');
 await expect(section.getByRole('heading',{name:'About ProDelta',exact:true})).toBeVisible();
 await expect(section.getByRole('link',{name:'Learn about ProDelta'})).toHaveAttribute('href','pages/company/about.html');
 await expect(section.locator('.home-about-copy p')).toHaveCount(4);
 await expect(section.locator('.home-about-motto')).toHaveText('Together, we make a positive difference.');
 for(const theme of ['light','dark']){
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  for(const width of [1440,768,390]){
   await page.setViewportSize({width,height:844});
   const grid=section.locator('.home-about-grid');
   const columns=await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
   expect(columns).toBe(width>900?2:1);
   await expect(section).toHaveCSS('text-align','left');
   const alignment=await grid.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    const previous=el.closest('section').previousElementSibling.querySelector('.wrap').getBoundingClientRect();
    return {center:Math.abs(rect.left-(document.documentElement.clientWidth-rect.right)),left:Math.abs(rect.left-previous.left),right:Math.abs(rect.right-previous.right)};
   });
   expect(alignment.center).toBeLessThanOrEqual(2);
   expect(alignment.left).toBeLessThanOrEqual(2);
   expect(alignment.right).toBeLessThanOrEqual(2);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  }
  if(theme==='light')await page.locator('.theme-switch').click();
 }
});

test('essential: dedicated About introduction aligns with the content grid in both themes',async({page})=>{
 await open(page,'pages/company/about.html');
 const section=page.locator('section.page-about');
 await expect(section.getByRole('heading',{name:'About ProDelta',level:1,exact:true})).toBeVisible();
 await expect(section.locator('.home-about-copy p')).toHaveCount(4);
 await expect(section.locator('.home-about-motto')).toHaveText('Together, we make a positive difference.');
 await expect(section.getByRole('link',{name:'Request a free sample'})).toHaveAttribute('href','contact.html?sample=1#inquiry');
 await expect(section.getByRole('link',{name:'Explore the Analytics Lab'})).toHaveAttribute('href','../analytics/work.html');
 await expect(page.getByRole('heading',{name:'Experience behind ProDelta'})).toBeVisible();
 await expect(page.locator('.credentialcard')).toBeVisible();
 for(const theme of ['light','dark']){
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  for(const width of [1440,768,390]){
   await page.setViewportSize({width,height:844});
   const grid=section.locator('.home-about-grid');
   expect(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(width>900?2:1);
   await expect(section).toHaveCSS('text-align','left');
   const actionOffset=await section.locator('.actions').evaluate(row=>
    Math.abs(row.firstElementChild.getBoundingClientRect().left-row.getBoundingClientRect().left));
   expect(actionOffset).toBeLessThanOrEqual(2);
   const alignment=await grid.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    const next=el.closest('section').nextElementSibling.querySelector('.wrap').getBoundingClientRect();
    const heading=el.querySelector('.home-about-heading').getBoundingClientRect();
    const copy=el.querySelector('.home-about-copy').getBoundingClientRect();
    return {center:Math.abs(rect.left-(document.documentElement.clientWidth-rect.right)),left:Math.abs(rect.left-next.left),right:Math.abs(rect.right-next.right),top:Math.abs(heading.top-copy.top),stacked:copy.top>=heading.bottom-2};
   });
   expect(alignment.center).toBeLessThanOrEqual(2);
   expect(alignment.left).toBeLessThanOrEqual(2);
   expect(alignment.right).toBeLessThanOrEqual(2);
   if(width>900)expect(alignment.top).toBeLessThanOrEqual(2);
   else expect(alignment.stacked).toBe(true);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  }
  if(theme==='light')await page.locator('.theme-switch').click();
 }
});
