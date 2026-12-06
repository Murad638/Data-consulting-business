const {test,expect}=require('@playwright/test');
test('ProDelta dark branding, homepage story and responsive layout', async ({page},info)=>{
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(page.locator('body')).toHaveCSS('background-color','rgb(250, 251, 254)');
  const card=page.locator('.prodelta-story-card');
  async function checkBrandCard(dark){
    await expect(card).toHaveCSS('background-color',dark?'rgb(24, 33, 31)':'rgb(255, 255, 255)');
    await expect(card.locator('.prodelta-wordmark-large')).toHaveCSS('font-weight','400');
    await expect(card.locator('.prodelta-wordmark-large em')).toHaveCSS('color',dark?'rgb(83, 199, 186)':'rgb(8, 127, 120)');
    for(const [i,label] of ['PRO','Δ'].entries()){
      const row=card.locator('.prodelta-story-row').nth(i),symbol=row.locator('.prodelta-story-symbol');
      await expect(symbol).toHaveText(label);await expect(symbol).toBeVisible();
      await expect(symbol).toHaveCSS('color',dark?'rgb(57, 201, 112)':'rgb(19, 124, 70)');
      const layout=await row.evaluate(el=>{const a=el.firstElementChild.getBoundingClientRect(),b=el.lastElementChild.getBoundingClientRect();return {left:a.right<=b.left,overflow:el.scrollWidth>el.clientWidth+2}});
      expect(layout.left).toBeTruthy();expect(layout.overflow).toBeFalsy();
    }
    await expect(card.locator('.prodelta-story-row h3').first()).toHaveCSS('color',dark?'rgb(243, 246, 245)':'rgb(16, 36, 58)');
    const geometry=await card.evaluate(el=>{const a=el.querySelector('.prodelta-story-top').getBoundingClientRect(),b=el.querySelector('.prodelta-story-values').getBoundingClientRect(),c=el.getBoundingClientRect();return {desktop:innerWidth>760,sideBySide:a.right<=b.left,stacked:a.bottom<=b.top,width:c.width,height:c.height}});
    expect(geometry.desktop?geometry.sideBySide:geometry.stacked).toBeTruthy();
    if(geometry.desktop&&geometry.width>=1000)expect(geometry.height).toBeLessThan(350);
  }
  await checkBrandCard(false);
  await card.screenshot({path:info.outputPath('prodelta-light-brand-card.png')});
  await page.screenshot({path:info.outputPath('prodelta-light-homepage.png'),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:'Switch to dark theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await checkBrandCard(true);
  await expect(page.locator('.site-header .brand')).toHaveAccessibleName('ProDelta home');
  await expect(page.locator('.site-header .brand')).toContainText('PROΔELTA');
  await expect(page.locator('body')).toHaveCSS('background-color','rgb(16, 20, 19)');
  await expect(page.locator('.hero-dashboard')).toHaveCSS('background-color','rgb(255, 255, 255)');
  await expect(page.locator('.prodelta-story')).toContainText('Professionalism for us.');
  await expect(page.locator('.prodelta-story')).toContainText('Profit for you.');
  await expect(page.locator('.prodelta-story h2')).toHaveText('Together, we make a positive difference.');
  await page.locator('.prodelta-story').scrollIntoViewIfNeeded();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await page.locator('.prodelta-story').screenshot({path:info.outputPath('prodelta-story.png')});
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.screenshot({path:info.outputPath('prodelta-homepage.png'),fullPage:true,animations:'disabled'});
  await page.goto('pages/company/contact.html');
  await expect(page.locator('.site-header .brand')).toHaveAccessibleName('ProDelta home');
  await expect(page.locator('input[name="_subject"]')).toHaveValue('ProDelta website inquiry');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.goto('pages/analytics/work.html');
  await expect(page.locator('.lab')).toBeVisible();
  await expect(page.locator('.lab')).toHaveCSS('background-color','rgb(24, 33, 31)');
  await page.getByRole('button',{name:'Switch to light theme'}).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(page.locator('body')).toHaveCSS('background-color','rgb(250, 251, 254)');
});

test('dark theme all pages, local links and analytics tooltip interaction',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./');
  await page.getByRole('button',{name:'Switch to dark theme'}).click();
  for(const file of ['index.html','pages/services/services.html','pages/analytics/work.html','pages/company/about.html','pages/company/contact.html','pages/services/consulting.html','pages/services/engineering.html','pages/services/intelligence.html','pages/services/automation.html','pages/services/modelling.html','pages/services/partnership.html','pages/company/privacy.html']){
    expect((await page.goto(file)).status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    await expect(page.locator('main h1')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  }
  await page.goto('pages/analytics/work.html?demo=plan');
  const lab=page.locator('[data-lab]'),tip=lab.locator('.chart-tooltip');
  await lab.locator('.chart-month[data-month="Jan"]').focus();
  await expect(tip).toBeVisible();
  await expect(tip).toContainText('Variance');
  await lab.locator('.chart-month[data-month="Jan"]').press('Enter');
  await expect(lab.locator('[data-month-filter]')).toHaveValue('Jan');
  const help=lab.locator('.labmetric .metric-help').first();
  await help.focus();await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');await expect(tip).toBeHidden();
  await help.scrollIntoViewIfNeeded();
  if(info.project.use.hasTouch)await help.tap();else await help.click();
  await expect(tip).toBeVisible();
  await page.evaluate(()=>window.scrollBy(0,100));
  await expect(tip).toBeHidden();
  expect(errors).toEqual([]);
});

test('integration and all nine Analytics Lab panels follow selected theme',async({page},info)=>{
 await page.goto('./');
 const diagram=page.locator('.integration-diagram');
 await expect(diagram).toHaveCSS('background-color','rgb(255, 255, 255)');
 await page.getByRole('button',{name:'Switch to dark theme'}).click();
 await expect(diagram).toHaveCSS('background-color','rgb(24, 33, 31)');
 await expect(diagram.locator('.integration-source').first()).toHaveCSS('background-color','rgb(27, 54, 48)');
 await diagram.screenshot({path:info.outputPath('prodelta-dark-integration.png'),animations:'disabled'});
 await page.goto('pages/analytics/work.html');
 const lab=page.locator('[data-lab]');
 await expect(lab).toHaveCSS('background-color','rgb(24, 33, 31)');
 await expect(lab.locator('.labmetric').first()).toHaveCSS('background-color','rgb(27, 54, 48)');
 await expect(lab.locator('.subchart').first()).toHaveCSS('background-color','rgb(20, 29, 27)');
 await expect(lab.locator('svg text[fill="#405569"]').first()).toHaveCSS('fill','rgb(168, 187, 181)');
 await lab.screenshot({path:info.outputPath('prodelta-dark-analytics.png'),animations:'disabled'});
 for(const key of ['sales','funnel','profit','product','reliability','efficiency','customers','plan','billing']){
  await lab.locator('[data-demo="'+key+'"]').click();
  await expect(lab.locator('.labmetric')).toHaveCount(4);
  await lab.locator('[data-period]').selectOption('first');
  await lab.locator('[data-segment]').selectOption({index:1});
  await expect(lab.locator('tbody tr')).toHaveCount(1);
  await expect(lab.locator('[data-results]')).not.toContainText(/NaN|Infinity|undefined/);
  await lab.locator('[data-labreset]').click();
 }
 await page.getByRole('button',{name:'Switch to light theme'}).click();
 await expect(lab).toHaveCSS('background-color','rgb(255, 255, 255)');
 await page.goto('./');
 await expect(diagram).toHaveCSS('background-color','rgb(255, 255, 255)');
});

test('default light even with dark system preference; dark calculator and animated filenames',async({page},info)=>{
 await page.emulateMedia({colorScheme:'dark'});
 await page.goto('./');
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.getByRole('button',{name:'Switch to dark theme'}).click();
 const files=page.locator('.dp-file-list span');
 await files.first().scrollIntoViewIfNeeded();
 await expect(files).toHaveCount(4);
 await expect(files.first()).toHaveCSS('color','rgb(241, 232, 230)');
 await expect.poll(()=>files.first().evaluate(el=>{const s=getComputedStyle(el);return ['rgb(38, 31, 30)','rgb(66, 43, 40)'].includes(s.backgroundColor)||s.animationName==='pd-dark-old-file'})).toBeTruthy();
 await page.goto('pages/analytics/work.html');
 const calc=page.locator('#calculator');
 await expect(calc.locator('.simulator')).toHaveCSS('background-color','rgb(24, 33, 31)');
 await expect(calc.locator('.result')).toHaveCSS('background-color','rgb(20, 29, 27)');
 await expect(calc.locator('#profit')).toHaveText('€3,600');
 await calc.locator('#range5').evaluate(el=>{el.value='20';el.dispatchEvent(new Event('input',{bubbles:true}))});
 await expect(calc.locator('#profit')).toHaveText('€4,880');
 await calc.locator('[data-reset]').click();
 await expect(calc.locator('#profit')).toHaveText('€3,600');
 for(const width of info.project.name==='mobile'?[320,375,390,430]:info.project.name==='tablet'?[820,1024]:[1280,1440,1920]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  await expect(calc.locator('.result')).toBeVisible();
 }
 await calc.screenshot({path:info.outputPath('prodelta-dark-calculator.png'),animations:'disabled'});
 await page.getByRole('button',{name:'Switch to light theme'}).click();
 await expect(calc.locator('.simulator')).toHaveCSS('background-color','rgb(255, 255, 255)');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

test('approved original styling and ProDelta brand voice',async({page})=>{
  await page.goto('/Data-consulting-business/index.html');
  await expect(page.locator('.hero h1')).toHaveText('Your own data analyst, without the cost of hiring one.');
  await expect(page.locator('.hero .eyebrow')).toHaveText('Data & Analytics Consulting · Estonia');
  await expect(page.locator('.hero .button').first()).toHaveCSS('border-radius','999px');
  await expect(page.locator('.strip')).toHaveCSS('background-color','rgb(36, 75, 75)');
  await expect(page.locator('.hero-dashboard')).toHaveCSS('border-radius','16px');
  expect(await page.locator('html').evaluate(el=>getComputedStyle(el).fontFamily)).toContain('system-ui');
  await expect(page.locator('main')).not.toContainText('not claimed production experience');
  await expect(page.locator('main')).not.toContainText(/\b(?:I|my|me|mine|myself)\b/i);
  await page.goto('/Data-consulting-business/pages/services/services.html');
  await expect(page.locator('main h1')).toHaveCount(1);
  await expect(page.locator('main')).not.toContainText('Data expertise without building an entire department.');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
});

 test('consultancy SEO positioning', async ({page})=>{
 await page.goto('/Data-consulting-business/index.html');
 await expect(page).toHaveTitle("ProDelta | Data Engineering, Analytics & Business Intelligence");
 await expect(page.locator('meta[name="description"]')).toHaveAttribute('content',"Estonia-based boutique data consultancy providing expert data engineering, business intelligence and reporting automation. Flexible data partnerships without the cost of building an internal data team.");
 const schema=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
 expect(schema.description).toBe("Estonia-based boutique data consultancy providing expert data engineering, business intelligence and reporting automation. Flexible data partnerships without the cost of building an internal data team.");
 await expect(page.locator('footer')).not.toContainText('Independent practice');
 });

test('consistent circular theme toggle, green service links and LinkedIn across themes',async({page})=>{
  // Compare identical static dashboard states rather than different animation frames.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./');
  await page.evaluate(()=>document.fonts.ready);
  const root=page.locator('html'), toggle=page.locator('.theme-switch');
  const links=page.locator('.home-services .servicecard .link');
  const benefit=page.locator('.dp-benefit .link').first();
  const geometry=async()=>await page.locator('.hero,.home-services,.strip').evaluateAll(nodes=>nodes.map(el=>({width:Math.round(el.getBoundingClientRect().width),height:Math.round(el.getBoundingClientRect().height)})));
  const light=await geometry();
  for(const theme of ['light','dark']){
    await expect(root).toHaveAttribute('data-theme',theme);
    await expect(toggle).toHaveCSS('border-radius','50%');
    const size=await toggle.boundingBox();expect(Math.abs(size.width-size.height)).toBeLessThanOrEqual(1);
    await expect(page.locator('.strip')).toHaveCSS('background-color','rgb(36, 75, 75)');
    await expect(page.locator('footer')).toHaveCSS('background-color',theme==='light'?'rgb(36, 75, 75)':'rgb(21, 45, 45)');
    await expect(page.locator('footer .footerlinks a').first()).toHaveCSS('color','rgb(208, 227, 223)');
    const color=theme==='light'?'rgb(8, 127, 120)':'rgb(92, 201, 184)';
    await expect(benefit).toHaveCSS('color',color);
    await expect(links).toHaveCount(6);
    for(const link of await links.all())await expect(link).toHaveCSS('color',color);
    await expect(page.locator('footer').getByRole('link',{name:'LinkedIn'})).toHaveAttribute('href','https://www.linkedin.com/company/prodelta-ee/');
    const current=await geometry();
    for(let i=0;i<light.length;i++){expect(Math.abs(light[i].width-current[i].width)).toBeLessThanOrEqual(1);expect(Math.abs(light[i].height-current[i].height)).toBeLessThanOrEqual(2);}
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
    if(theme==='light')await toggle.click();
  }
  await page.goto('pages/services/services.html');
  for(const link of await page.locator('.servicecard .link').all())await expect(link).toHaveCSS('color','rgb(92, 201, 184)');
  await toggle.click();
  for(const link of await page.locator('.servicecard .link').all())await expect(link).toHaveCSS('color','rgb(8, 127, 120)');
  await expect(page.locator('footer').getByRole('link',{name:'LinkedIn'})).toHaveAttribute('href','https://www.linkedin.com/company/prodelta-ee/');
});

test('personal LinkedIn is on the About profile and company LinkedIn remains in the footer',async({page})=>{
 await page.goto('pages/company/about.html');
 const personal=page.locator('.career').getByRole('link',{name:'LinkedIn profile'});
 await expect(personal).toBeVisible();
 await expect(personal).toHaveAttribute('href','https://www.linkedin.com/in/murad-khalilov-641016187/');
 await expect(personal).toHaveAttribute('rel','noopener noreferrer');
 await expect(page.locator('footer').getByRole('link',{name:'ProDelta on LinkedIn'})).toHaveAttribute('href','https://www.linkedin.com/company/prodelta-ee/');
 await expect(page.locator('footer a[href="https://www.linkedin.com/in/murad-khalilov-641016187/"]')).toHaveCount(0);
 await page.goto('./');
 await expect(page.locator('a[href="https://www.linkedin.com/in/murad-khalilov-641016187/"]')).toHaveCount(0);
});

test('homepage services use the approved open layout and business-focused categories',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('./');
 const section=page.locator('.home-services');
 const cards=section.locator('.servicecard');
 await expect(section.getByRole('heading',{name:'Our services',exact:true})).toBeVisible();
 await expect(cards).toHaveCount(6);
 await expect(cards.locator('h3')).toHaveText(["Business Analytics & Intelligence","Data Management & Architecture","Dashboards & Reporting","Data Engineering & Automation","Data Modelling & Quality","Ongoing Data Partnership"]);
 const expectedLinks=["pages/services/consulting.html","pages/services/engineering.html","pages/services/intelligence.html","pages/services/automation.html","pages/services/modelling.html","pages/services/partnership.html"];
 for(const theme of ['light','dark']){
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  const color=theme==='light'?'rgb(8, 127, 120)':'rgb(92, 201, 184)';
  for(let i=0;i<6;i++){
   const card=cards.nth(i);
   await expect(card).toHaveAttribute('href',expectedLinks[i]);
   await expect(card).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
   await expect(card).toHaveCSS('border-top-width','0px');
   await expect(card.locator('.ico')).toHaveCSS('border-radius','50%');
   await expect(card.locator('.ico')).toHaveCSS('color',color);
   await expect(card.locator('.link')).toHaveCSS('color',color);
  }
  const width=await page.evaluate(()=>innerWidth);
  const columns=await section.locator('.servicegrid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(width<=600?1:width<=900?2:3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  if(theme==='light')await page.locator('.theme-switch').click();
 }
});

test('homepage delivery process and reasons to choose ProDelta remain readable in both themes',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('./');
 const process=page.locator('.home-process'),why=page.locator('.home-why');
 await expect(process.getByRole('heading',{name:'From business questions to reliable solutions.'})).toBeVisible();
 await expect(process.locator('li h4')).toHaveText(["Understand your business","Explore a free sample","Agree scope and pricing","Build or improve your solution","Review and hand over","Maintain and develop"]);
 await expect(process.locator('.home-process-number')).toHaveText(['1','2','3','4','5','6']);
 await expect(why.getByRole('heading',{name:'Why ProDelta?',exact:true})).toBeVisible();
 await expect(why.locator('article h4')).toHaveText(["Business first","Reliable data foundation","Technology independence","Cost-conscious solutions","Practical over complex","Long-term partnership"]);
 await expect(process.getByRole('link',{name:'Request a free sample'})).toHaveAttribute('href','pages/company/contact.html?sample=1#inquiry');
 await expect(process.getByRole('link',{name:'Explore ongoing partnership'})).toHaveAttribute('href','pages/services/partnership.html');
 const measure=async()=>await page.locator('.home-process,.home-why').evaluateAll(nodes=>nodes.map(el=>Math.round(el.getBoundingClientRect().height)));
 await page.evaluate(()=>document.fonts.ready);
 const light=await measure();
 for(const theme of ['light','dark']){
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  await expect(process.locator('.home-process-number').first()).toHaveCSS('border-radius','50%');
  const color=theme==='light'?'rgb(8, 127, 120)':'rgb(92, 201, 184)';
  for(const icon of await why.locator('.home-why-icon').all())await expect(icon).toHaveCSS('color',color);
  const width=await page.evaluate(()=>innerWidth);
  const columns=await why.locator('.home-why-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(width<=600?1:2);
  const approachColumns=await process.locator('.home-approach-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(approachColumns).toBe(width<=900?1:2);
  await expect(process.locator('.home-why')).toHaveCount(1);
  await expect(page.locator('section.home-why')).toHaveCount(0);
  const current=await measure();
  for(let i=0;i<light.length;i++)expect(Math.abs(light[i]-current[i])).toBeLessThanOrEqual(2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  if(theme==='light')await page.locator('.theme-switch').click();
 }
});
