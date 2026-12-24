import { expect, test } from '@playwright/test';
test.use({ serviceWorkers: 'allow' });

test('after one visit, the whole site works offline', async ({ page, context }) => {
  await page.goto('/library/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  for (const path of ['/library/dogen/', '/trace/', '/sit/count/']) {
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].some(f => f.family === 'Mincho' && f.status === 'loaded'); })).toBe(true);
  }
  await page.goto('/search/?q=dogen');
  await expect(page.locator('.results li').first()).toContainText('Dōgen');
  await page.goto('/sit/count/');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.locator('#stage')).toBeVisible();
});
