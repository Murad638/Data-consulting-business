async function chooseDashboard(page,key){const mobile=page.locator('.al-mobile-report select');if(await mobile.isVisible())await mobile.selectOption(key);else await page.locator('[data-demo="'+key+'"]').click()}
const {test,expect}=require('@playwright/test');
const pages=['index.html','pages/services/services.html','pages/analytics/work.html','pages/company/about.html','pages/company/contact.html','pages/company/privacy.html'];
async function open(page,file){const errors=[];page.on('pageerror',e=>errors.push(e.message));const response=await page.goto(file);expect(response.status()).toBe(200);await expect(page.locator('main h1')).toBeVisible();return errors}
async function noOverflow(page){expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),'horizontal overflow').toBeLessThanOrEqual(2)}
for(const file of pages)test('layout and links: '+file,async({page},info)=>{const errors=await open(page,file);await noOverflow(page);await expect(page.locator('main h1')).toHaveCount(1);const links=await page.locator('a[href],link[href],script[src]').evaluateAll(nodes=>[...new Set(nodes.map(n=>n.href||n.src).filter(u=>u&&u.startsWith(location.origin+'/Data-consulting-business/')).map(u=>u.split('#')[0]))]);for(const link of links){const r=await page.request.get(link);expect(r.status(),link).toBe(200)}expect(errors).toEqual([]);if(['index.html','pages/analytics/work.html','pages/company/contact.html'].includes(file))await page.screenshot({path:info.outputPath(file.replaceAll('/','-')+'.png'),fullPage:true})});
test('responsive navigation',async({page})=>{await open(page,'index.html');const toggle=page.locator('.navtoggle');if(await toggle.isVisible()){await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','true')}const summary=page.locator('.drop summary');const chevron=summary.locator('.nav-chevron');await expect(chevron).toBeVisible();const alignment=await summary.evaluate(el=>{const label=el.querySelector('span').getBoundingClientRect(),icon=el.querySelector('.nav-chevron').getBoundingClientRect();return {offset:Math.abs(label.top+label.height/2-icon.top-icon.height/2),gap:icon.left-label.right}});expect(alignment.offset).toBeLessThan(1);expect(alignment.gap).toBeGreaterThanOrEqual(6);await summary.click();await expect(page.locator('.dropmenu a').first()).toBeVisible();await expect(chevron).toHaveCSS('transform','matrix(-1, 0, 0, -1, 0, 0)');await page.locator('.dropmenu a').first().click();await expect(page).toHaveURL(/services\.html#dashboards-analysis$/);await noOverflow(page)});
test('all dashboards and filters',async({page})=>{const errors=await open(page,'pages/analytics/work.html');const lab=page.locator('[data-lab]');const keys=['sales','funnel','profit','product','reliability','efficiency','customers','plan','billing'];for(const key of keys){await chooseDashboard(page,key);await expect(lab.locator('.labmetric')).toHaveCount(4);await expect(lab.locator('.trend-svg')).toBeVisible();await lab.locator('[data-period]').selectOption('first');await lab.locator('[data-segment]').selectOption({index:1});await expect(lab.locator('tbody tr')).toHaveCount(1);await expect(lab.locator('[data-results]')).not.toContainText(/NaN|Infinity|undefined/);await noOverflow(page);await lab.locator('[data-labreset]').click();await expect(lab.locator('[data-period]')).toHaveValue('6');await expect(lab.locator('[data-segment]')).toHaveValue('all');await expect(lab.locator('[data-month-filter]')).toHaveValue('all')}await chooseDashboard(page,'plan');await expect(lab.locator('.labcharts')).toContainText('Actual revenue vs plan');await expect(lab.locator('.labcharts')).toContainText('Target');await expect(lab.getByRole('button',{name:/download csv/i})).toBeVisible();expect(errors).toEqual([])});
test('profit scenario arithmetic, loss and reset',async({page})=>{const errors=await open(page,'pages/analytics/work.html#calculator');const set=async(id,value)=>page.locator('#'+id).evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}))},value);await expect(page.locator('#calculator input[type="range"]')).toHaveCount(6);await expect(page.locator('#calculator .scenario-head [data-reset]')).toBeVisible();await expect(page.locator('#calcInsight')).toHaveCount(0);await expect(page.locator('#calculator .calculator-note')).toBeVisible();await expect(page.locator('#calculator .result .calculator-note')).toHaveCount(0);await expect(page.locator('#calculator .calc-grid .metric-help')).toHaveCount(6);await expect(page.locator('#profit')).toHaveText('€3,600');await expect(page.locator('#margin')).toHaveText('14.4%');await expect(page.locator('#breakEven')).toHaveText('€10,938');await set('range5',20);await expect(page.locator('#scenarioRevenue')).toHaveText('€30,000');await expect(page.locator('#profit')).toHaveText('€4,880');await expect(page.locator('#taxAmount')).toHaveText('€1,220');await set('range1',100);await expect(page.locator('#profit')).toHaveClass(/loss/);await expect(page.locator('#taxAmount')).toHaveText('€0');await expect(page.locator('#breakEven')).toHaveText('Not achievable');await set('range0',0);await expect(page.locator('#margin')).toHaveText('N/A');await page.locator('[data-reset]').click();await expect(page.locator('#profit')).toHaveText('€3,600');expect(errors).toEqual([])});
test('contact form validation and successful Formspree submission (mocked, no email)',async({page})=>{
 const errors=await open(page,'pages/company/contact.html?topic=engineering');const form=page.locator('#inquiry');
 await expect(form).toHaveAttribute('action','https://formspree.io/f/mqpqoolj');await expect(form.locator('.required-mark')).toHaveCount(2);await expect(form.locator('[name="topic"]')).toHaveValue('Data Integration & Automation');
 expect(await form.evaluate(f=>f.checkValidity())).toBe(false);
 await form.locator('[name="email"]').fill('not-an-email');await form.locator('[name="question"]').fill('Test reporting question only');expect(await form.evaluate(f=>f.checkValidity())).toBe(false);
 await form.locator('[name="email"]').fill('test@example.com');expect(await form.evaluate(f=>f.checkValidity())).toBe(true);
 const bounds=await form.evaluate(f=>{const r=f.getBoundingClientRect(),b=f.querySelector('button[type=submit]').getBoundingClientRect();return {formCenter:r.left+r.width/2,buttonCenter:b.left+b.width/2,viewportCenter:document.documentElement.clientWidth/2}});expect(Math.abs(bounds.formCenter-bounds.viewportCenter)).toBeLessThan(3);expect(Math.abs(bounds.buttonCenter-bounds.formCenter)).toBeLessThan(3);
 let submitted;await page.route('https://formspree.io/f/mqpqoolj',async route=>{submitted={method:route.request().method(),body:route.request().postData(),accept:route.request().headers().accept};await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true}'})});
 await form.getByRole('button',{name:'Send inquiry'}).click();await expect(form.locator('.formstatus')).toContainText('Thank you for your inquiry');await expect(form.locator('[name="email"]')).toHaveValue('');await expect(form.locator('button[type=submit]')).toBeEnabled();expect(submitted.method).toBe('POST');expect(submitted.accept).toBe('application/json');expect(submitted.body).toContain('test@example.com');expect(submitted.body).toContain('Test reporting question only');expect(submitted.body).toContain('name="_gotcha"');await expect(page).toHaveURL(/contact\.html\?topic=engineering$/);expect(errors).toEqual([]);
});
test('contact submission failure preserves input and allows retry',async({page})=>{
 await open(page,'pages/company/contact.html');const form=page.locator('#inquiry');await form.locator('[name="email"]').fill('test@example.com');await form.locator('[name="question"]').fill('Test question');
 await page.route('https://formspree.io/f/mqpqoolj',route=>route.fulfill({status:429,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"error":"limit"}'}));
 await form.locator('button[type=submit]').click();await expect(form.locator('.formstatus')).toContainText('submission limit');await expect(form.locator('[name="question"]')).toHaveValue('Test question');await expect(form.locator('button[type=submit]')).toBeEnabled();
 await page.unroute('https://formspree.io/f/mqpqoolj');await page.route('https://formspree.io/f/mqpqoolj',route=>route.abort('failed'));await form.locator('button[type=submit]').click();await expect(form.locator('.formstatus')).toContainText('Delivery could not be confirmed');await expect(form.locator('[name="email"]')).toHaveValue('test@example.com');await expect(form.locator('button[type=submit]')).toBeEnabled();
});

test('interactive chart tooltip, legend and cross-filter',async({page})=>{const errors=await open(page,'pages/analytics/work.html?demo=plan');const lab=page.locator('[data-lab]'),jan=lab.locator('.chart-month[data-month="Jan"]'),tip=lab.locator('.chart-tooltip');await jan.focus();await expect(tip).toBeVisible();await expect(tip).toContainText('Variance');await expect(tip).toContainText('Actual');await jan.press('Enter');await expect(lab.locator('[data-month-filter]')).toHaveValue('Jan');await expect(lab.locator('[data-active-filter]')).toContainText('Jan 2026');await expect(lab.locator('.chart-month[data-month="Jan"]')).toHaveAttribute('aria-pressed','true');const toggle=lab.locator('.legend-toggle').first();await toggle.click();await expect(toggle).toHaveAttribute('aria-pressed','false');await expect(lab.locator('[data-series="0"].series-muted').first()).toBeVisible();await lab.locator('.segment-row').first().click();await expect(lab.locator('tbody tr')).toHaveCount(1);await lab.locator('[data-labreset]').click();await expect(lab.locator('[data-month-filter]')).toHaveValue('all');await expect(lab.locator('[data-segment]')).toHaveValue('all');await chooseDashboard(page,'customers');await expect(lab.locator('.donut-mark').first()).toBeVisible();await lab.locator('.donut-mark').first().focus();await expect(tip).toContainText('of total');await expect(lab.getByRole('button',{name:/download csv/i})).toBeVisible();expect(errors).toEqual([])});

test('metric help and findings follow dashboard filters',async({page})=>{await open(page,'pages/analytics/work.html');const lab=page.locator('[data-lab]');const button=lab.locator('.labmetric .metric-help').first();await button.focus();await expect(lab.locator('.chart-tooltip')).toBeVisible();await expect(lab.locator('.chart-tooltip')).toContainText('Total sales revenue');await page.keyboard.press('Escape');await expect(lab.locator('.chart-tooltip')).toBeHidden();const finding=lab.locator('.labinsight');await expect(finding).toContainText('Key findings');await expect(finding).toContainText('Business implications');await expect(finding).toContainText('Recommended actions');const before=await finding.textContent();await lab.locator('[data-segment]').selectOption({index:1});expect(await finding.textContent()).not.toBe(before);await expect(lab.locator('.labmetric .metric-help')).toHaveCount(4);});

test('metric tooltip dismisses on second activation, outside press and scroll',async({page},info)=>{await open(page,'pages/analytics/work.html');const lab=page.locator('[data-lab]'),button=lab.locator('.labmetric .metric-help').first(),tip=lab.locator('.chart-tooltip');const activate=()=>info.project.use.hasTouch?button.tap():button.click();await button.scrollIntoViewIfNeeded();await activate();await expect(tip).toBeVisible();await expect(button).toHaveAttribute('aria-expanded','true');await activate();await expect(tip).toBeHidden();await expect(button).toHaveAttribute('aria-expanded','false');await activate();await expect(tip).toBeVisible();await lab.locator('[data-question]').click();await expect(tip).toBeHidden();await button.scrollIntoViewIfNeeded();await activate();await expect(tip).toBeVisible();await page.evaluate(()=>window.scrollBy(0,100));await expect(tip).toBeHidden();await noOverflow(page);});
test('mobile dashboard spacing at narrow widths',async({page},info)=>{if(info.project.name!=='mobile')test.skip();for(const width of [320,375,390,430]){await page.setViewportSize({width,height:844});await open(page,'pages/analytics/work.html');const lab=page.locator('[data-lab]');await noOverflow(page);await expect(lab.locator('.labmetric')).toHaveCount(4);await expect(lab.locator('.labmetric').first()).not.toContainText('Calculated from demo data');const layout=await lab.locator('.labmetrics').evaluate(el=>{const [a,b,c]=[...el.children].map(n=>n.getBoundingClientRect());return {column:b.left-a.right,row:c.top-a.bottom}});expect(layout.column).toBeGreaterThanOrEqual(10);expect(layout.row).toBeGreaterThanOrEqual(10);await lab.locator('.labmetrics').scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('mobile-dashboard-'+width+'.png')});}});

// Responsive marketing and integration layout: protect approved copy, layout and readable labels.
test('homepage integration layout and focused content',async({page},info)=>{
 await open(page,'index.html');await expect(page.locator('main h1')).toHaveText(/Dedicated data team,.*without the cost of hiring one\./s);
 await expect(page.locator('main [data-lab]')).toHaveCount(0);await expect(page.locator('.arch-view')).toHaveCount(4);
 await expect(page.locator('.source-pair span')).toHaveCount(6);await expect(page.locator('#integrations')).not.toContainText(/Pipedrive|HubSpot|Salesforce|Odoo|Shopify/);
 const widths=info.project.name==='desktop'?[1101,1280,1440,1920]:info.project.name==='tablet'?[820,1100]:[320,375,390,430];
 for(const width of widths){await page.setViewportSize({width,height:950});await noOverflow(page);
  const layout=await page.locator('.architecture-flow').evaluate(el=>{const a=el.querySelector('.source-view').getBoundingClientRect(),b=el.querySelector('.pipeline-view').getBoundingClientRect(),c=el.querySelector('.warehouse-view').getBoundingClientRect();return {sideBySide:b.left>=a.right,allHorizontal:c.left>=b.right,overflow:[...el.querySelectorAll('.arch-view,.source-pair span')].some(x=>x.scrollWidth>x.clientWidth+2)}});
  expect(layout.sideBySide).toBe(true);expect(layout.allHorizontal).toBe(width>760);expect(layout.overflow).toBe(false);await expect(page.locator('.arch-caption')).toBeVisible();
  await page.locator('#integrations').screenshot({path:info.outputPath('integration-'+width+'.png')});
 }
});


test('compact calculator layout and reset alignment',async({page},info)=>{await open(page,'pages/analytics/work.html#calculator');const widths=info.project.name==='desktop'?[901,1280,1440,1920]:info.project.name==='tablet'?[820,900]:[320,375,390,430];for(const width of widths){await page.setViewportSize({width,height:950});await noOverflow(page);const calc=page.locator('#calculator .simulator');const sizes=await calc.evaluate(e=>{const left=e.querySelector('.sliders').getBoundingClientRect(),right=e.querySelector('.result').getBoundingClientRect(),reset=e.querySelector('[data-reset]').getBoundingClientRect();return {width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,horizontal:right.left>=left.right,resetWidth:reset.width,resetHeight:reset.height,overflow:[...e.querySelectorAll('.sliders,.result,.slider-heading,.slider-caption,.calc-grid>div')].some(n=>n.scrollWidth>n.clientWidth+2)}});expect(sizes.width).toBeLessThanOrEqual(width-32);expect(sizes.horizontal).toBe(width>900);expect(sizes.resetWidth).toBeLessThan(110);expect(sizes.resetHeight).toBeGreaterThanOrEqual(width<=680?44:36);expect(sizes.overflow).toBe(false);if(width>900)expect(sizes.height).toBeLessThan(1050);await calc.screenshot({path:info.outputPath('calculator-'+width+'.png')});}});

test('calculator input help explains all six filters without changing inputs',async({page},info)=>{const errors=await open(page,'pages/analytics/work.html#calculator');const calc=page.locator('#calculator'),buttons=calc.locator('.slider-caption .metric-help');await expect(buttons).toHaveCount(6);const original=await calc.locator('input[type="range"]').evaluateAll(xs=>xs.map(x=>x.value));for(let i=0;i<6;i++){const button=buttons.nth(i),explanation=calc.locator('#range-help-'+i);await button.scrollIntoViewIfNeeded();if(info.project.use.hasTouch)await button.tap();else await button.click();await expect(button).toHaveAttribute('aria-expanded','true');await expect(explanation).toBeVisible();await expect(explanation).not.toBeEmpty();await noOverflow(page);await button.press('Escape');await expect(explanation).toBeHidden();await expect(button).toHaveAttribute('aria-expanded','false');}expect(await calc.locator('input[type="range"]').evaluateAll(xs=>xs.map(x=>x.value))).toEqual(original);await expect(calc.locator('#profit')).toHaveText('€3,600');expect(errors).toEqual([])});

test('Cloudflare extensionless routes and sample inquiry navigation',async({page})=>{
 const errors=await open(page,'pages/services/services#data-integration');
 await expect(page.locator('.sv-contact-card a[href*="sample=1"]')).toHaveAttribute('href',/contact\.html\?sample=1#inquiry$/);
 await open(page,'pages/company/contact?sample=1&topic=engineering');
 await expect(page.locator('.dp-sample-intent')).toBeVisible();
 await expect(page.locator('#inquiry [name="topic"]')).toHaveValue('Data Integration & Automation');
 expect(errors).toEqual([]);
});
test('theme persistence and CSP-compatible analytics',async({page})=>{
 const errors=await open(page,'index.html');
 const violations=[];await page.addInitScript(()=>{window.cspViolations=[];document.addEventListener('securitypolicyviolation',e=>window.cspViolations.push(e.effectiveDirective+' '+e.blockedURI));});
 const response=await page.goto('pages/analytics/work.html');expect(response.headers()['content-security-policy']).toContain("script-src 'self'");
 expect(response.headers()['x-frame-options']).toBe('DENY');
 await expect(page.locator('.theme-switch')).toBeVisible();
 await page.locator('.theme-switch').click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(page.locator('[data-lab] .labmetric')).toHaveCount(4);
 await chooseDashboard(page,'profit');await expect(page.locator('[data-lab] .labmetric')).toHaveCount(4);
 await page.locator('.theme-switch').click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 expect(await page.evaluate(()=>window.cspViolations)).toEqual([]);expect(errors).toEqual([]);
});

test('direct email option is available without displaying the email address',async({page})=>{
 await open(page,'pages/company/contact.html');
 const option=page.locator('aside[aria-label="Direct email option"]');
 await expect(option.getByRole('heading',{name:'Prefer direct contact?'})).toBeVisible();
 await expect(option.getByRole('link',{name:'Send a direct message'})).toHaveAttribute('href','mailto:murad.khalilov.data@gmail.com?subject=ProDelta%20inquiry');
 await expect(page.locator('body')).not.toContainText('murad.khalilov.data@gmail.com');
 await noOverflow(page);
});
test('homepage lead generation and focused demo stories',async({page})=>{
 await open(page,'index.html');const cta=page.locator('.pd-hero .actions').getByRole('link',{name:/Book a consultation/});
 await expect(cta).toHaveAttribute('href','pages/company/contact.html#inquiry');await expect(page.locator('.pd-tool-list:not([aria-hidden]) li')).toHaveCount(13);
 await expect(page.locator('#demo-stories .pd-explore-card')).toHaveCount(3);await page.locator('.demo-open').click();
 await expect(page.locator('#dashboard-dialog')).toContainText('synthetic, not client results');await expect(page.locator('#dashboard-dialog .hero-dashboard a.link')).toHaveAttribute('href',/demo=sales#demo-sales$/);
 await page.locator('.demo-close').click();await noOverflow(page);
 await page.locator('.theme-switch').click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await noOverflow(page);await cta.click();await expect(page.locator('main')).toContainText('free 20-minute conversation');
});


test('technology explorer supports click toggle, keyboard and dark mode',async({page})=>{
 const errors=await open(page,'index.html'),section=page.locator('.pd-tools'),detail=page.locator('#pd-tool-detail'),marquee=section.locator('.pd-marquee'),track=section.locator('.pd-marquee-track');
 await expect(section.locator('.pd-tool-list:not([aria-hidden]) .pd-tool')).toHaveCount(13);
 await expect(section.getByRole('button',{name:/Pause animation|Resume animation/})).toHaveCount(0);
 await expect(detail).toBeHidden();
 const airflow=section.getByRole('button',{name:'Apache Airflow',exact:true});
 await airflow.focus();await airflow.press('Enter');await expect(airflow).toHaveAttribute('aria-pressed','true');
 await expect(marquee).toHaveClass(/is-paused/);
 await expect(detail).toBeVisible();await expect(detail).toContainText('Schedule reliable data workflows');
 await expect(detail.locator('a')).toHaveAttribute('href',/demo=reliability$/);
 await airflow.press('Enter');await expect(detail).toBeHidden();await expect(airflow).toHaveAttribute('aria-pressed','false');await expect(track).toHaveCSS('animation-play-state','running');
 const r=section.getByRole('button',{name:'R',exact:true});await r.focus();await r.press('Enter');await expect(r).toHaveAttribute('aria-pressed','true');await expect(detail).toContainText('Analyse business performance');
 await expect(page.locator('footer')).toHaveCSS('background-color','rgb(36, 75, 75)');
 await page.locator('.theme-switch').click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.locator('footer')).toHaveCSS('background-color','rgb(21, 45, 45)');
 await expect(detail).toBeVisible();await noOverflow(page);expect(errors).toEqual([]);
});
test('technology ribbon loops, toggles on click, and respects reduced motion',async({page})=>{
 await open(page,'index.html');const section=page.locator('.pd-tools'),track=section.locator('.pd-marquee-track'),marquee=section.locator('.pd-marquee');
 await expect(track).toHaveCSS('animation-name','pd-tool-scroll');await expect(section.locator('.pd-tool-list[aria-hidden=true]')).toHaveCount(1);
 const python=section.getByRole('button',{name:'Python',exact:true});await python.focus();await python.press('Enter');await expect(marquee).toHaveClass(/is-paused/);await python.press('Enter');await expect(track).toHaveCSS('animation-play-state','running');
 await page.emulateMedia({reducedMotion:'reduce'});await expect(track).toHaveCSS('animation-name','none');const dbx=section.getByRole('button',{name:/Databricks/});await dbx.click();await expect(section.locator('#pd-tool-detail')).toContainText('platform option');await expect(section.locator('#pd-tool-detail')).toContainText('TECHNOLOGY OPTION');await expect(dbx).toHaveAttribute('aria-pressed','true');await dbx.click();await expect(dbx).toHaveAttribute('aria-pressed','false');await expect(section.locator('#pd-tool-detail')).toBeHidden();await expect(track).toHaveCSS('animation-name','none');await noOverflow(page);
});

test('visible ribbon card freezes in place and resumes without a separate button',async({page})=>{await open(page,'index.html');test.skip(!await page.evaluate(()=>matchMedia('(hover:hover) and (pointer:fine)').matches),'Mouse hover test; touch tested separately');const ribbon=page.locator('.pd-marquee'),track=ribbon.locator('.pd-marquee-track');await ribbon.scrollIntoViewIfNeeded();const frame=await ribbon.boundingBox();await page.mouse.move(frame.x+frame.width/2,frame.y+frame.height/2);const hit=await ribbon.evaluate(el=>{const r=el.getBoundingClientRect();return [...el.querySelectorAll('.pd-tool')].map(b=>{const q=b.getBoundingClientRect();return {x:q.x+q.width/2,y:q.y+q.height/2};}).find(p=>p.x>r.left+12&&p.x<r.right-12&&p.y>r.top&&p.y<r.bottom);});expect(hit).toBeTruthy();await page.mouse.click(hit.x,hit.y);await expect(ribbon).toHaveClass(/is-paused/);await expect(page.locator('#pd-tool-detail')).toBeVisible();await expect(track).toHaveCSS('animation-play-state','paused');await page.mouse.click(hit.x,hit.y);await expect(ribbon).not.toHaveClass(/is-paused/);await expect(page.locator('#pd-tool-detail')).toBeHidden();await expect(track).toHaveCSS('animation-play-state','running');});

test('touch deselection clears sticky hover colours in both themes',async({page})=>{
 await open(page,'index.html');test.skip(!await page.evaluate(()=>matchMedia('(hover:none) and (pointer:coarse)').matches),'Touch screen only');
 await page.emulateMedia({reducedMotion:'reduce'});
 const r=page.locator('.pd-tool-list:not([aria-hidden])').getByRole('button',{name:'R',exact:true}),detail=page.locator('#pd-tool-detail');
 for(const theme of ['light','dark']){
  if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('.theme-switch').click();
  const normal=theme==='dark'?'rgb(32, 39, 51)':'rgb(255, 255, 255)';
  const selected=theme==='dark'?'rgb(33, 54, 84)':'rgb(232, 240, 255)';
  await expect(r).toHaveCSS('background-color',normal);await r.tap();await expect(r).toHaveAttribute('aria-pressed','true');await expect(r).toHaveCSS('background-color',selected);await expect(detail).toBeVisible();
  await r.tap();await expect(r).toHaveAttribute('aria-pressed','false');await expect(detail).toBeHidden();await expect(r).toHaveCSS('background-color',normal);await expect(r).toHaveCSS('box-shadow','none');
 }
 await page.emulateMedia({reducedMotion:'no-preference'});await expect(page.locator('.pd-marquee-track')).toHaveCSS('animation-play-state','running');
});

// Verify actual track movement rather than only selection, or a reduced-motion simulation.
test('touch selection freezes the moving ribbon until the same card is tapped again',async({page})=>{
 await open(page,'index.html');test.skip(!await page.evaluate(()=>matchMedia('(hover:none) and (pointer:coarse)').matches),'Touch screen only');
 await page.emulateMedia({reducedMotion:'no-preference'});
 const ribbon=page.locator('.pd-marquee'),track=ribbon.locator('.pd-marquee-track'),detail=page.locator('#pd-tool-detail');
 await ribbon.scrollIntoViewIfNeeded();
 const position=()=>track.evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el).transform).m41);
 const initial=await position();await expect.poll(async()=>Math.abs((await position())-initial)).toBeGreaterThan(3);
 const hit=await ribbon.evaluate(el=>{const r=el.getBoundingClientRect();return [...el.querySelectorAll('.pd-tool')].map(b=>{const q=b.getBoundingClientRect();return {x:(Math.max(q.left,r.left)+Math.min(q.right,r.right))/2,y:q.y+q.height/2,width:Math.min(q.right,r.right)-Math.max(q.left,r.left),name:b.querySelector('.pd-tool-name').textContent};}).find(p=>p.width>65&&p.y>0&&p.y<innerHeight);});
 expect(hit).toBeTruthy();await page.touchscreen.tap(hit.x,hit.y);
 await expect(detail).toBeVisible();await expect(ribbon).toHaveClass(/is-paused/);await expect(track).toHaveCSS('animation-play-state','paused');
 const frozen=await position();await page.waitForTimeout(350);expect(Math.abs((await position())-frozen)).toBeLessThan(.5);
 const pressed=ribbon.locator('.pd-tool[aria-pressed=true]');await expect(pressed).toHaveCount(2);
 const point=await ribbon.evaluate(el=>{const r=el.getBoundingClientRect();return [...el.querySelectorAll('.pd-tool[aria-pressed=true]')].map(b=>{const q=b.getBoundingClientRect();return {x:(Math.max(q.left,r.left)+Math.min(q.right,r.right))/2,y:q.y+q.height/2,width:Math.min(q.right,r.right)-Math.max(q.left,r.left)};}).find(p=>p.width>30&&p.y>0&&p.y<innerHeight);});
 expect(point).toBeTruthy();await page.touchscreen.tap(point.x,point.y);await expect(detail).toBeHidden();await expect(pressed).toHaveCount(0);await expect(track).toHaveCSS('animation-play-state','running');const resumed=await position();await expect.poll(async()=>Math.abs((await position())-resumed)).toBeGreaterThan(3);
});
