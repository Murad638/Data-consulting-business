const {test,expect}=require('@playwright/test');

test('services uses the homepage process and readable previews on both screen sizes',async({page})=>{
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('./');
  const home=await page.locator('#process .pd-work-step').allTextContents();
  const homeIcon=await page.locator('#process .process-icon').first().evaluate(el=>getComputedStyle(el).width);
  await page.goto('pages/services/services.html');
  await expect(page.locator('#process .pd-work-step')).toHaveCount(3);
  expect(await page.locator('#process .pd-work-step').allTextContents()).toEqual(home);
  await expect(page.locator('#process .process-icon').first()).toHaveCSS('width',homeIcon);
  await expect(page.locator('.sv-preview:visible .sv-metric span').first()).toHaveCSS('font-size',width>760?'14px':'12px');
  await expect(page.locator('.sv-contact-card')).toHaveCSS('background-color','rgb(18, 61, 58)');
  const choice=page.locator('#choices [data-service="calculators-simulators"]');
  await choice.click();
  const price=page.locator('#sv-price');
  await price.focus();await price.press('ArrowRight');
  await expect(page.locator('#sv-price-value')).toHaveText('€86');
  await expect(page.locator('#sv-profit')).toHaveText('€3,100');
  await page.locator('#delivery-details summary').click();
  await expect(page.locator('.sv-detail-row').first().locator('p').first()).toHaveCSS('font-size','16px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 }
});


test('detailed Services column labels retain brand green in both themes',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('pages/services/services.html');
 await page.locator('#delivery-details summary').click();
 const labels=page.locator('.sv-detail-header span').nth(1);
 await expect(labels).toHaveCSS('color','rgb(8, 127, 120)');
 await page.getByRole('button',{name:'Switch to dark theme'}).click();
 await expect(labels).toHaveCSS('color','rgb(112, 219, 184)');
 await page.setViewportSize({width:390,height:850});
 await expect(page.locator('.sv-detail-row strong').first()).toHaveCSS('color','rgb(112, 219, 184)');
});
