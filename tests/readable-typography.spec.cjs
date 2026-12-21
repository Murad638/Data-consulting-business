const {test,expect}=require('@playwright/test');

test('approved reading scale and green homepage CTA in both themes',async({page})=>{
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    await page.goto('./');
    for(const theme of ['light','dark']){
      if(await page.locator('html').getAttribute('data-theme')!==theme){
        await page.getByRole('button',{name:'Switch to '+theme+' theme'}).click();
      }
      const faq=page.locator('.shared-faq details').first();
      await faq.locator('summary').click();
      await expect(faq.locator('summary')).toHaveCSS('font-size',width>760?'17px':'16px');
      await expect(faq.locator('p')).toHaveCSS('font-size','16px');
      await expect(page.locator('.pd-service p').first()).toHaveCSS('font-size',width>760?'16px':'15px');
      await expect(page.locator('.pd-contact-card')).toHaveCSS('background-color','rgb(18, 61, 58)');
      await expect(page.locator('.pd-contact-card p')).toHaveCSS('font-size',width>760?'16px':'15px');
      await expect(page.locator('.pd-contact-card h2')).toHaveCSS('font-size',width>760?'32px':'25px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
      await faq.locator('summary').click();
    }
  }
});

test('common reading scale across consultancy, Academy and Insights pages',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  for(const [route,selector,size] of [
    ['pages/services/services.html','.offer-detail:not([hidden]) .offer-lead','16px'],
    ['pages/analytics/work.html','.dp-demo-tile strong','16px'],
    ['pages/company/about.html','.career article p','16px'],
    ['pages/company/contact.html','.shared-faq details summary','17px'],
    ['pages/company/privacy.html','.prose p','16px'],
    ['pages/academy/academy.html','#academy-home .tile p','16px'],
    ['pages/insights/insights.html','.insight-copy p','16px'],
    ['pages/insights/data-contracts.html','.editorial-body > p','18px']
  ]){
    expect((await page.goto(route)).status()).toBe(200);
    const copy=page.locator(selector).first();
    await expect(copy).toHaveCSS('font-size',size);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
  }
});
