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

test('a book opens, turns and closes with the keyboard',async({page})=>{
  await page.goto('/books/the-park-bench-murder.html');
  await page.locator('#open').click();
  await expect(page.locator('#reader')).toBeVisible();
  await page.waitForTimeout(1900);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.reader-bar p')).toContainText(/Pages? 1/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#reader')).toBeHidden();
  await expect(page.locator('#open')).toBeFocused();
});
test('with reduced motion the scenes are still and every line shows',async({browser})=>{
  const page=await (await browser.newContext({reducedMotion:'reduce',baseURL:'http://127.0.0.1:8000'})).newPage();
  await page.goto('/');
  for(const s of data.series)for(const l of s.scene.lines)await expect(page.locator('.pin p',{hasText:l})).toBeVisible();
});
