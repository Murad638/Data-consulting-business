const {test,expect}=require('@playwright/test');
test('dashboard dialog cycles through all nine previews and supports manual controls',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('./');await page.locator('.demo-open').click();
 const hero=page.locator('#dashboard-dialog .hero-dashboard');
 await expect(hero.locator('.paneltop strong')).toHaveText('Business performance');await expect(hero.locator('.preview-count')).toHaveText('01 / 09');
 for(const key of ['customers','reliability','profit','product','funnel','efficiency','plan','billing','sales']){
  await hero.locator('.preview-next').click();await expect(hero.locator('a.link')).toHaveAttribute('href',new RegExp('demo='+key+'#demo-'+key+'$'));
 }
 await hero.locator('.preview-prev').click();await expect(hero.locator('.preview-count')).toHaveText('09 / 09');
 await expect(hero.locator('.preview-pause')).toHaveAttribute('aria-pressed','true');await hero.locator('.preview-pause').click();await expect(hero.locator('.preview-pause')).toHaveAttribute('aria-pressed','false');
 await page.locator('.demo-close').click();await expect(page.locator('#dashboard-dialog')).toBeHidden();
});
test('reduced motion keeps data streams static and normal motion animates the full hero',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('./');
 const hero=page.locator('.pd-hero');await expect(hero).toHaveClass(/signal-paused/);
 const canvas=page.locator('#wavefield');await expect(canvas).toBeVisible();
 const snapshot=async()=>canvas.evaluate(el=>el.toDataURL());const initial=await snapshot();
 await page.waitForTimeout(300);expect(await snapshot()).toBe(initial);
 await page.emulateMedia({reducedMotion:'no-preference'});await expect.poll(snapshot).not.toBe(initial);
 await expect(hero.locator('.signal-motion,.signal-review')).toHaveCount(0);
});
test('shared service examples and integration motion markup',async({page})=>{
 await page.goto('./');await expect(page.locator('#services .pd-service')).toHaveCount(4);
 await expect(page.locator('.architecture-flow .arch-view')).toHaveCount(4);
 await page.goto('pages/services/services.html');await expect(page.locator('.offer-detail')).toHaveCount(4);await expect(page.locator('.offer-detail .link').first()).toHaveAttribute('href',/demo=profit#demo-profit$/);
});
test('integration connections animate and respect reduced motion',async({page})=>{
 await page.goto('./');const diagram=page.locator('.architecture-flow');await diagram.scrollIntoViewIfNeeded();
 await expect(diagram.locator('.link-last i')).toHaveCSS('animation-iteration-count','infinite');
 await page.emulateMedia({reducedMotion:'reduce'});await expect(diagram.locator('.link-last i')).toHaveCSS('animation-name','none');
});
test('sample offer, outcomes and relevant service demo links',async({page})=>{
 await page.goto('./');await expect(page.locator('.pd-outcomes a')).toHaveCount(3);
 await expect(page.locator('.pd-contact-card a[href*="sample=1"]')).toBeVisible();
 await page.goto('pages/services/services.html#data-integration');await expect(page.locator('#data-integration .offer-links a').first()).toHaveAttribute('href',/demo=efficiency/);
 await page.goto('pages/analytics/work.html');await expect(page.locator('.dp-demo-preview a')).toHaveCount(3);
 await page.goto('pages/company/contact.html?sample=1');await expect(page.locator('.dp-sample-intent')).toBeVisible();await expect(page.locator('textarea[name="question"]')).toHaveAttribute('placeholder',/sample dashboard/i);
});
test('touch service and Explore cards stay accessible and sample CTA is not floating',async({page},info)=>{
 test.skip(!info.project.use.hasTouch,'Touch layouts only');await page.goto('./');
 await expect(page.locator('#demo-stories .pd-explore-card')).toHaveCount(3);await expect(page.locator('.pd-mobile-contact')).toHaveCount(0);
 await expect(page.locator('.pd-contact-card a[href*="sample=1"]')).toBeVisible();
 for(const card of await page.locator('#services .pd-service').all()){await card.scrollIntoViewIfNeeded();await expect(card.locator('h3')).toBeVisible();await expect(card.locator('p')).toBeVisible();}
 await page.goto('pages/services/services.html');await expect(page.locator('.dp-mobile-contact')).toHaveCount(0);
 await page.goto('pages/analytics/work.html');const tile=page.locator('.dp-demo-tile').first();await tile.scrollIntoViewIfNeeded();await expect(tile).toHaveClass(/dp-preview-visible/);
});
test('homepage service cards respond to hover without changing the layout',async({page})=>{
 await page.goto('./');test.skip(!await page.evaluate(()=>matchMedia('(hover:hover) and (pointer:fine)').matches),'Mouse interaction');
 const cards=page.locator('#services .pd-service');await expect(cards).toHaveCount(4);
 for(const card of await cards.all()){await card.hover();await expect(card.locator('h3')).toBeVisible();await expect(card.locator('p')).toBeVisible();await expect(card).toHaveCSS('border-top-color','rgb(8, 127, 120)');await page.mouse.move(0,0);}
});



test('homepage outcomes and data links select the requested dashboard even without query parameters',async({page})=>{
 for(const [index,key] of ['efficiency','profit','plan'].entries()){
  await page.goto('./');
  await page.locator('.pd-outcomes a').nth(index).click();
  await expect(page.locator('[data-lab] [data-demo="'+key+'"]')).toHaveAttribute('aria-pressed','true');
  await page.goto('pages/analytics/work.html#demo-'+key);
  await expect(page.locator('[data-lab] [data-demo="'+key+'"]')).toHaveAttribute('aria-pressed','true');
 }
 await page.goto('./');
 await expect(page.locator('.pd-service .service-art')).toHaveCount(4);
 await expect(page.locator('.signal-legend')).toHaveCount(0);
});


test('refined services and Lab retain functional navigation in both themes',async({page})=>{
 await page.goto('./');
 const art=page.locator('.pd-service .service-art');
 await expect(art).toHaveCount(4);
 await expect(art.nth(0)).toHaveCSS('color','rgb(132, 150, 165)');
 await expect(art.nth(1)).toHaveCSS('color','rgb(132, 150, 165)');
 for(const theme of ['light','dark']){
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  await page.goto('pages/services/services.html#data-integration');
  await expect(page.locator('.offer-detail:visible')).toHaveCount(1);
  await expect(page.locator('#data-integration .service-art')).toBeVisible();
  await page.locator('#data-integration .offer-links a').first().click();
  await expect(page.locator('[data-demo="efficiency"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.lab-section-nav a')).toHaveCount(4);
  await expect(page.locator('.labmetric')).toHaveCount(4);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
  if(theme==='light')await page.locator('.theme-switch').click();
 }
});


test('Geist typography and cohesive process visuals respect mobile and motion settings',async({page})=>{
 await page.goto('./');
 expect(await page.evaluate(async()=>{await document.fonts.load('600 16px Geist');return [...document.fonts].some(f=>f.family==='Geist'&&f.status==='loaded')})).toBe(true);
 expect(await page.locator('html').evaluate(el=>getComputedStyle(el).fontFamily)).toContain('Geist');
 const process=page.locator('#process');await expect(process.locator('.process-icon')).toHaveCount(3);
 await expect(page.locator('.pd-explore')).toHaveCSS('background-color','rgb(245, 247, 248)');
 expect(await process.evaluate(el=>getComputedStyle(el,'::after').animationName)).toBe('none');
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
 await page.goto('pages/company/about.html');await expect(page.locator('.career')).toBeVisible();
 await page.goto('pages/company/contact.html');await expect(page.locator('#inquiry')).toBeVisible();
 await expect(page.locator('#inquiry')).toHaveAttribute('action','https://formspree.io/f/mqpqoolj');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
});

test('shared brand, four service offers and identical FAQ on homepage and Contact',async({page})=>{
 await page.goto('./');
 const questions=await page.locator('#faq details').allTextContents();
 await expect(page.locator('#faq details')).toHaveCount(6);
 await page.goto('pages/company/contact.html');
 expect(await page.locator('#faq details').allTextContents()).toEqual(questions);
 await page.locator('#faq details summary').first().click();await expect(page.locator('#faq details p').first()).toBeVisible();
 await expect(page.locator('#inquiry select option').filter({hasText:'Corporate training'})).toHaveCount(0);
 for(const url of ['pages/academy/academy.html','pages/academy/assessment.html','pages/academy/sql-lab.html','pages/academy/dbt.html','pages/insights/insights.html','pages/insights/data-contracts.html','pages/company/privacy.html']){
  await page.goto(url);
  expect(await page.locator('body').evaluate(el=>getComputedStyle(el).fontFamily)).toContain('Geist');
  await expect(page.locator('header a[href*="corporate-training"]')).toHaveCount(0);
 }
});
