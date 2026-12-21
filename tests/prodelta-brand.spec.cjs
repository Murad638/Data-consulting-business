async function chooseDashboard(page,key){const mobile=page.locator('.al-mobile-report select');if(await mobile.isVisible())await mobile.selectOption(key);else await page.locator('[data-demo="'+key+'"]').click()}
const {test,expect}=require('@playwright/test');
test('ProDelta dark branding, redesigned homepage and responsive layout', async ({page},info)=>{
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(page.locator('body')).toHaveCSS('background-color','rgb(250, 251, 254)');
  const hero=page.locator('.pd-hero'),pipeline=page.locator('.pipeline-engine');
  await expect(hero).toBeVisible();await expect(pipeline).toContainText('PROΔELTA');
  await page.screenshot({path:info.outputPath('prodelta-light-homepage.png'),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:'Switch to dark theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.locator('.site-header .brand')).toHaveAccessibleName('ProDelta home');
  await expect(page.locator('.site-header .brand')).toContainText('PROΔELTA');
  await expect(page.locator('body')).toHaveCSS('background-color','rgb(16, 20, 19)');
  await page.locator('.demo-open').click();await expect(page.locator('.hero-dashboard')).toHaveCSS('background-color','rgb(16, 35, 31)');await page.locator('.demo-close').click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await page.screenshot({path:info.outputPath('prodelta-homepage.png'),fullPage:true,animations:'disabled'});
  await page.goto('pages/company/contact.html');
  await expect(page.locator('.site-header .brand')).toHaveAccessibleName('ProDelta home');
  await expect(page.locator('input[name="_subject"]')).toHaveValue('ProDelta website inquiry');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.goto('pages/analytics/work.html');
  await expect(page.locator('.lab')).toBeVisible();
  await expect(page.locator('.lab')).toHaveCSS('background-color','rgb(24, 33, 32)');
  await page.getByRole('button',{name:'Switch to light theme'}).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(page.locator('body')).toHaveCSS('background-color','rgb(250, 251, 254)');
});

test('dark theme all pages, local links and analytics tooltip interaction',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./');
  await page.getByRole('button',{name:'Switch to dark theme'}).click();
  for(const file of ['index.html','pages/services/services.html','pages/analytics/work.html','pages/company/about.html','pages/company/contact.html','pages/company/privacy.html']){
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
 const diagram=page.locator('.architecture-flow');
 await expect(diagram.locator('.source-pair span').first()).toHaveCSS('background-color','rgb(245, 247, 248)');
 await page.getByRole('button',{name:'Switch to dark theme'}).click();
 await expect(diagram.locator('.source-pair span').first()).toHaveCSS('background-color','rgb(27, 34, 39)');
 await expect(diagram.locator('.pipeline-engine')).toContainText('PROΔELTA');
 await diagram.screenshot({path:info.outputPath('prodelta-dark-integration.png'),animations:'disabled'});
 await page.goto('pages/analytics/work.html');
 const lab=page.locator('[data-lab]');
 await expect(lab).toHaveCSS('background-color','rgb(24, 33, 32)');
 await expect(lab.locator('.labmetric').first()).toHaveCSS('background-color','rgb(32, 41, 47)');
 await expect(lab.locator('.subchart').first()).toHaveCSS('background-color','rgb(24, 33, 32)');
 await expect(lab.locator('svg text[fill="#405569"]').first()).toHaveCSS('fill','rgb(168, 187, 181)');
 await lab.screenshot({path:info.outputPath('prodelta-dark-analytics.png'),animations:'disabled'});
 for(const key of ['sales','funnel','profit','product','reliability','efficiency','customers','plan','billing']){
  await chooseDashboard(page,key);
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
 await expect(diagram.locator('.source-pair span').first()).toHaveCSS('background-color','rgb(245, 247, 248)');
});

test('default light even with dark system preference; dark calculator and data streams',async({page},info)=>{
 await page.emulateMedia({colorScheme:'dark'});
 await page.goto('./');
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.getByRole('button',{name:'Switch to dark theme'}).click();
 await expect(page.locator('#wavefield')).toBeVisible();
 await expect(page.locator('.pd-hero')).toHaveCSS('background-color','rgb(7, 27, 22)');
 await page.goto('pages/analytics/work.html#calculator');
 const calc=page.locator('#calculator');
 await expect(calc.locator('.simulator')).toHaveCSS('background-color','rgb(24, 33, 32)');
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
  await expect(page.locator('.pd-hero h1')).toHaveText(/Dedicated data team,.*without the cost of hiring one\./s);
  await expect(page.locator('.pd-hero .pd-kicker')).toHaveText('DATA ENGINEERING · ANALYTICS · BUSINESS INTELLIGENCE');
  await expect(page.locator('#services .pd-service')).toHaveCount(4);
  await expect(page.locator('#demo-stories .pd-explore-card')).toHaveCount(3);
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
  const links=page.locator('#services .pd-service .pd-arrow');
  const benefit=page.locator('.pd-outcomes .pd-arrow').first();
  const geometry=async()=>await page.locator('.pd-hero,.pd-services,.pd-explore').evaluateAll(nodes=>nodes.map(el=>({width:Math.round(el.getBoundingClientRect().width),height:Math.round(el.getBoundingClientRect().height)})));
  const light=await geometry();
  for(const theme of ['light','dark']){
    await expect(root).toHaveAttribute('data-theme',theme);
    await expect(toggle).toHaveCSS('border-radius','50%');
    const size=await toggle.boundingBox();expect(Math.abs(size.width-size.height)).toBeLessThanOrEqual(1);
    await expect(page.locator('footer')).toHaveCSS('background-color',theme==='light'?'rgb(36, 75, 75)':'rgb(21, 45, 45)');
    await expect(page.locator('footer .footerlinks a').first()).toHaveCSS('color','rgb(208, 227, 223)');
    const color=theme==='light'?'rgb(8, 127, 120)':'rgb(112, 219, 184)';
    await expect(benefit).toHaveCSS('color',color);
    await expect(links).toHaveCount(4);
    for(const link of await links.all())await expect(link).toHaveCSS('color',color);
    await expect(page.locator('footer').getByRole('link',{name:'LinkedIn'})).toHaveAttribute('href','https://www.linkedin.com/company/prodelta-ee/');
    const current=await geometry();
    for(let i=0;i<light.length;i++){expect(Math.abs(light[i].width-current[i].width)).toBeLessThanOrEqual(1);expect(Math.abs(light[i].height-current[i].height)).toBeLessThanOrEqual(2);}
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
    if(theme==='light')await toggle.click();
  }
  await page.goto('pages/services/services.html');
  for(const link of await page.locator('.offer-detail .link').all())await expect(link).toHaveCSS('color','rgb(112, 219, 184)');
  await toggle.click();
  for(const link of await page.locator('.offer-detail .link').all())await expect(link).toHaveCSS('color','rgb(8, 127, 120)');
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

test('homepage service cards link to the four approved service areas', async ({page}) => {
 await page.goto('./');const cards=page.locator('#services .pd-service');
 await expect(cards.locator('h3')).toHaveText(['Dashboards & analysis','Calculators & simulators','Data integration & automation','Ongoing data partnership']);
 await expect(page.locator('.offer-calc')).toHaveCount(0);
 for(const slug of ['dashboards-analysis','calculators-simulators','data-integration','ongoing-data-partnership']){
  const card=page.locator('#services .pd-service[href$="#'+slug+'"]');
  await card.click();await expect(page).toHaveURL(new RegExp('services\\.html#'+slug+'$'));await page.goBack();
 }
 await cards.last().click();await page.getByRole('link',{name:/Discuss monthly support/}).click();await expect(page.locator('[name=topic]')).toHaveValue('Ongoing Data Partnership');
});

test('homepage process, engagement options, security and direct FAQ remain readable in both themes',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('./');
 const process=page.locator('#process'),engagement=page.locator('#engagement'),faq=page.locator('#faq');
 await expect(process.locator('h3')).toHaveText(['Discover','Build','Deliver']);
 await engagement.locator('summary').click();await expect(engagement.locator('article h3')).toHaveText(['Fixed-scope project','Ongoing partnership','Targeted improvements']);
 await expect(engagement.locator('a')).toHaveAttribute('href','pages/services/services.html#ongoing-data-partnership');
 await expect(page.locator('#data-control summary')).toBeVisible();await expect(faq.locator('details')).toHaveCount(6);
 for(const question of await faq.locator('details').all()){await question.locator('summary').click();await expect(question.locator('p')).toBeVisible();await question.locator('summary').click();}
 for(const theme of ['light','dark']){
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  if(theme==='light')await page.locator('.theme-switch').click();
 }
});

