const {test,expect}=require('@playwright/test');
test('hero cycles through nine dashboards without name buttons',async({page})=>{
 await page.clock.install();
 await page.goto('./');
 const hero=page.locator('.hero-dashboard');
 await expect(hero.locator('.paneltop strong')).toHaveText('Business performance');
 await expect(hero.locator('.hero-dashboard-controls button')).toHaveCount(0);
 for(const key of ['customers','reliability','profit','product','funnel','efficiency','plan','billing']){
  await page.clock.runFor(2000);
  await expect(hero.locator('a.link')).toHaveAttribute('href',new RegExp('demo='+key+'$'));
  await expect(hero.locator('.hero-chart svg')).toBeVisible();
 }
 await page.clock.runFor(2000);
 await expect(hero.locator('.hero-chart > div')).toHaveCount(12);
 await page.clock.runFor(2000);
 await expect(hero.locator('.paneltop strong')).toHaveText('Customer analytics');
});
test('reduced motion keeps hero static',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('./');
 await expect(page.locator('.hero-dashboard .paneltop strong')).toHaveText('Business performance');
 await expect(page.locator('.hero-dashboard-controls button')).toHaveCount(0);
});
test('shared service examples and integration motion markup',async({page})=>{
 await page.goto('./');
 await expect(page.locator('.home-services .offer-card')).toHaveCount(4);
 await expect(page.locator('.integration-diagram .motion-flow-dot')).toHaveCount(3);
 await page.goto('pages/services/services.html');
 await expect(page.locator('.offer-detail')).toHaveCount(4);
 await expect(page.locator('.offer-detail .link').first()).toHaveAttribute('href',/demo=profit$/);

});
test('integration flow stays active while visible without pause button',async({page})=>{
 await page.goto('./');
 const diagram=page.locator('.integration-diagram');
 await diagram.scrollIntoViewIfNeeded();
 await expect(diagram).toHaveClass(/motion-flow-running/);
 await expect(diagram.locator('.motion-flow-dot').first()).toHaveCSS('animation-iteration-count','infinite');
 await expect(page.locator('.integration-motion-controls')).toHaveCount(0);
 await expect(diagram).toHaveClass(/motion-flow-running/);
});
test('sample offer, transformation, and relevant service demo links',async({page})=>{
 await page.goto('./');
 const transform=page.locator('.dp-transform');
 await expect(transform).toBeVisible();
 await transform.scrollIntoViewIfNeeded();
 await expect(transform).toHaveClass(/dp-transform-play/);
 await expect(transform.locator('.dp-transform-dot')).toHaveCSS('animation-iteration-count','infinite');
 await expect(transform.locator('button')).toHaveCount(0);
 await expect(page.locator('.cta a.button')).toHaveAttribute('href',/sample=1/);
 await page.goto('pages/services/services.html#data-integration');
 await expect(page.locator('#data-integration .offer-links a').first()).toHaveAttribute('href',/demo=efficiency/);
 await page.goto('pages/analytics/work.html');
 await expect(page.locator('.dp-demo-preview a')).toHaveCount(3);
 await page.goto('pages/company/contact.html?sample=1');
 await expect(page.locator('.dp-sample-intent')).toBeVisible();
 await expect(page.locator('textarea[name="question"]')).toHaveAttribute('placeholder',/sample dashboard/i);
});

test('touch previews replay on return to view and sample CTA is not floating',async({page},info)=>{
 test.skip(!info.project.use.hasTouch,'Touch layouts only');
 await page.goto('./');
 const previews=page.locator('.samplecard .samplemini');
 await expect(previews).toHaveCount(3);
 for(const preview of await previews.all()){
  await preview.scrollIntoViewIfNeeded();
  await expect(preview).toHaveClass(/dp-preview-visible/);
  await page.evaluate(()=>window.scrollTo(0,0));
  await expect(preview).not.toHaveClass(/dp-preview-visible/);
  await preview.scrollIntoViewIfNeeded();
  await expect(preview).toHaveClass(/dp-preview-visible/);
 }
 await expect(page.locator('.dp-mobile-contact')).toHaveCount(0);
 await expect(page.locator('.cta a.button')).toHaveAttribute('href',/sample=1/);
 const card=page.locator('.home-services .offer-card').first();
 await card.scrollIntoViewIfNeeded();
 await expect(card.locator('.offer-explanation p').first()).toBeVisible();
 await expect(card.locator('.offer-example')).toBeVisible();
 await expect(card.locator(':scope > ul > li').first()).toBeVisible();
 await page.goto('pages/services/services.html');
 await expect(page.locator('.dp-mobile-contact')).toHaveCount(0);
 await page.goto('pages/analytics/work.html');
 const tile=page.locator('.dp-demo-tile').first();
 await tile.scrollIntoViewIfNeeded();
 await expect(tile).toHaveClass(/dp-preview-visible/);
});

test('homepage service cards lift and settle like the challenge cards', async ({page}) => {
 await page.goto('./');
 test.skip(!await page.evaluate(() => matchMedia('(hover:hover) and (pointer:fine)').matches), 'Mouse interaction');
 const reference = page.locator('.challenge-section .servicecard').first();
 await reference.hover();
 await expect(reference).toHaveCSS('translate', '0px -3px');
 const shadow = await reference.evaluate(el => getComputedStyle(el).boxShadow);
 for (const card of await page.locator('.offer-card').all()) {
  await card.hover();
  await expect(card).toHaveCSS('translate', '0px -3px');
  await expect(card).toHaveCSS('box-shadow', shadow);
  await expect(card.locator('.offer-example')).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(card).toHaveCSS('translate', 'none');
  await expect(card).toHaveCSS('box-shadow', 'none');
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.locator('.offer-card').first().hover();
 await expect(page.locator('.offer-card').first()).toHaveCSS('translate', 'none');
});
