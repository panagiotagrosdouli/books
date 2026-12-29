const {test,expect}=require('@playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;
const data=require('../books.json');
const urls=['/',...Object.keys(data.books).map(id=>`/books/${id}.html`)];
for(const url of urls)test(`${url} fits the screen and passes WCAG checks`,async({page})=>{
  await page.goto(url);
  await expect(page.locator('h1')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  const r=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect(r.violations).toEqual([]);
});
test('home lists every book',async({page})=>{await page.goto('/');await expect(page.locator('.book')).toHaveCount(Object.keys(data.books).length)});
test('old book links redirect',async({page})=>{await page.goto('/#book/book-ii-shadow-protocol');await expect(page).toHaveURL(/books\/shadow-protocol\.html$/)});
