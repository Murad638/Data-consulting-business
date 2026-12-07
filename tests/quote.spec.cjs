const {test, expect} = require('@playwright/test');

test('compare a discounted order with its costs', async ({page}) => {
  await page.goto('pages/analytics/work.html#pricing-calculator');
  const tool = page.getByRole('form', {name:'Discount and gross profit calculator'});
  await expect(tool.locator('[data-profit]')).toHaveText('€1,500.00');
  await expect(tool.locator('[data-margin]')).toHaveText('33.3%');
  await expect(tool.locator('[data-message]')).toContainText('€500.00');
  const box = await tool.boundingBox();
  const section = await page.locator('#pricing-calculator .wrap').boundingBox();
  expect(Math.abs(box.width - section.width)).toBeLessThan(2);
  await tool.getByLabel('Proposed discount').fill('40');
  await expect(tool.locator('[data-message]')).toContainText('just covers');
  await tool.getByLabel('Proposed discount').fill('100');
  await expect(tool.locator('[data-profit]')).toHaveText('-€3,000.00');
  await expect(tool.locator('[data-margin]')).toHaveText('—');
  await tool.getByLabel('Cost per unit').fill('');
  await expect(tool.locator('[data-profit]')).toHaveText('—');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});
