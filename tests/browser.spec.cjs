const {test,expect}=require('@playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;
test.beforeEach(async({page})=>{await page.goto('/');await expect(page.locator('#book-count')).toHaveText('43 stories');});
test('catalogue and saved progress persist',async({page})=>{
 await page.goto('/#books');await expect(page.locator('#status')).toContainText('43 of 43');
 await page.locator('#query').fill('AFTER 2:13');await expect(page.locator('#results .book').first()).toBeVisible();
 const card=page.locator('#results .book').filter({hasText:'AFTER 2:13'}).first();await card.locator('[data-save]').click();
 await page.goto('/#reading-list');await expect(page.locator('#saved-books .book')).toHaveCount(1);await page.locator('.reading-progress select').selectOption('reading');
 await page.reload();await expect(page.locator('.reading-progress select')).toHaveValue('reading');
});
test('guide and atlas respond',async({page})=>{
 await page.goto('/#concierge');await page.locator('#guide-input').fill('science fiction mystery');await page.locator('#guide-form button').click();await expect(page.locator('#guide-results .match-card').first()).toBeVisible();
 await page.goto('/#atlas');await page.locator('#atlas-plus').click();await expect(page.locator('#atlas-zoom-label')).toHaveText('125%');
});
test('routes render without uncaught errors',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const route of ['home','books','bookshelf','start','author','atlas','reading-list','concierge','journal','contact','book/after-2-13']){
 await page.goto('/#'+route);await expect(page.locator('[data-view]:not([hidden])')).toHaveCount(1);await expect(page.locator('[data-view]:not([hidden]) h1').first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
 }expect(errors).toEqual([]);
});
test('automated WCAG checks on representative routes',async({page})=>{
 for(const route of ['home','books','concierge','reading-list','atlas','journal','contact']){
 await page.goto('/#'+route);await expect(page.locator('#book-count')).toHaveText('43 stories');const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();expect.soft(results.violations,route).toEqual([]);
 }
});
