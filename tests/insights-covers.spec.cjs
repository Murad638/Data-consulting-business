const {test,expect}=require('@playwright/test');

test('Insights retains its reading list and gives each article a unique matching cover',async({page})=>{
  await page.goto('pages/insights/insights.html');
  const cards=page.locator('.reading .insights-list article');
  await expect(cards).toHaveCount(8);
  const articles=await cards.evaluateAll(items=>items.map(card=>({
    href:card.querySelector('h2 a').href,
    image:card.querySelector('.insight-cover img').src,
    alt:card.querySelector('.insight-cover img').alt
  })));
  expect(new Set(articles.map(a=>a.image)).size).toBe(8);
  await page.getByRole('button',{name:'Business',exact:true}).click();
  await expect(cards.filter({visible:true})).toHaveCount(2);
  await page.getByRole('button',{name:'All articles'}).click();
  await page.getByRole('searchbox',{name:'Search articles'}).fill('Data Contracts');
  await expect(cards.filter({visible:true})).toHaveCount(1);
  for(const entry of articles){
    expect(entry.alt.length).toBeGreaterThan(10);
    expect((await page.goto(entry.href)).status()).toBe(200);
    const cover=page.locator('.editorial-cover img');
    await expect(cover).toHaveCount(1);
    await expect(cover).toHaveAttribute('alt',entry.alt);
    expect(await cover.evaluate(img=>img.src)).toBe(entry.image);
    await expect.poll(()=>cover.evaluate(img=>img.complete&&img.naturalWidth>0)).toBeTruthy();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
  }
});
