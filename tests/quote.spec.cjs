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

test('price floor and volume trade-off respond to a loss-making quote', async ({page}) => {
  await page.goto('pages/analytics/work.html#pricing-calculator');
  const tool = page.locator('.quote-tool');
  await expect(tool.locator('[data-floor]')).toContainText('€85.72');
  await expect(tool.locator('[data-volume]')).toContainText('17 extra');
  await tool.getByLabel('Cost per unit').fill('600');
  await tool.getByLabel('Quantity').fill('500');
  await expect(tool.locator('[data-revenue]')).toHaveText('€45,000.00');
  await expect(tool.locator('[data-profit]')).toHaveText('-€255,000.00');
  await expect(tool.locator('[data-floor]')).toContainText('€857.15');
  await expect(tool.locator('[data-volume]')).toContainText('cannot generate positive');
});

test('show a labelled example if the pricing script is unavailable', async ({page}) => {
  await page.route('**/quote-calculator.js*', route => route.abort());
  await page.goto('pages/analytics/work.html#pricing-calculator');
  const tool = page.locator('.quote-tool');
  await expect(tool.getByLabel('Cost per unit')).toBeDisabled();
  await expect(tool.locator('[data-offline]')).toBeVisible();
  await expect(tool.locator('[data-profit]')).toHaveText('€1,500.00');
});
